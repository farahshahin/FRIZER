
const express = require("express");
const cors = require("cors");
const {initializeApp, cert, getApps} = require("firebase-admin/app");
const {getAuth} = require("firebase-admin/auth");
const {getFirestore, FieldValue} = require("firebase-admin/firestore");
const {randomBytes} = require("node:crypto");

const app = express();

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.length === 0 ||
            allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Origin not allowed"));
    },
    methods: ["POST", "GET", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json({limit: "1mb"}));

if (!getApps().length) {
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

    if (!serviceAccountJson) {
        throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is missing");
    }

    initializeApp({
        credential: cert(JSON.parse(serviceAccountJson)),
        projectId: "frizer-71224",
    });
}

const auth = getAuth();
const db = getFirestore();

const DAY = 86400000;
const now = () => FieldValue.serverTimestamp();

class ApiError extends Error {
    constructor(code, message) {
        super(message);
        this.code = code;
    }
}

function fail() {
    throw new ApiError("invalid-argument", "Invalid input");
}

function str(value, max) {
    if (typeof value !== "string" || value.length > max) fail();
    return value.trim();
}

function choices(value) {
    if (!Array.isArray(value) || value.length > 10) fail();
    return [...new Set(value.map((v) => str(v, 80)))];
}

function id(value) {
    const v = str(value, 80);
    if (!/^[a-zA-Z0-9_-]{16,80}$/.test(v)) fail();
    return v;
}

async function limit(uid, action, max) {
    const day = Math.floor(Date.now() / DAY);
    const ref = db.collection("rateLimits")
        .doc(`${uid}_${action}_${day}`);

    await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const count = snap.exists ? snap.data().count : 0;

        if (count >= max) {
            throw new ApiError("resource-exhausted", "Daily request limit");
        }

        tx.set(ref, {
            count: count + 1,
            expiresAt: new Date((day + 2) * DAY),
        });
    });
}

async function getUser(req) {
    const header = req.headers.authorization || "";
    const match = header.match(/^Bearer (.+)$/);

    if (!match) {
        throw new ApiError("unauthenticated", "Sign in first");
    }

    try {
        return await auth.verifyIdToken(match[1]);
    } catch {
        throw new ApiError("unauthenticated", "Invalid or expired session");
    }
}

async function saveFeedback(uid, d) {
    await limit(uid, "saveFeedback", 30);

    const key = id(d.id);

    if (!Number.isInteger(d.rating) || d.rating < 1 || d.rating > 5) {
        fail();
    }

    const ref = db.collection("feedbacks").doc(key);
    const customer = db.collection("customers").doc(uid);

    const payload = {
        ownerId: uid,
        rating: d.rating,
        reasons: choices(d.reasons),
        text: str(d.text, 2000),
        createdAt: now(),
    };

    await db.runTransaction(async (tx) => {
        const old = await tx.get(ref);

        if (old.exists) {
            if (old.data().ownerId !== uid) {
                throw new ApiError("permission-denied", "Not your feedback");
            }
            return;
        }

        tx.create(ref, payload);
        tx.set(customer, {updatedAt: now()}, {merge: true});
    });

    return {id: key};
}

async function createNomination(uid, d) {
    await limit(uid, "createNomination", 30);

    const key = id(d.id);
    const feedbackId = id(d.feedbackId);
    const name = str(d.name, 100);
    const phone = str(d.phone, 20);
    const reasons = choices(d.reasons);
    const reasonText = str(d.reasonText, 1000);

    if (!name || !/^\+[1-9]\d{7,14}$/.test(phone) ||
        (!reasons.length && !reasonText)) {
        fail();
    }

    const ref = db.collection("nominations").doc(key);

    await db.runTransaction(async (tx) => {
        const feedback = await tx.get(
            db.collection("feedbacks").doc(feedbackId),
        );
        const old = await tx.get(ref);

        if (!feedback.exists || feedback.data().ownerId !== uid ||
            (old.exists && old.data().ownerId !== uid)) {
            throw new ApiError("permission-denied", "Invalid ownership");
        }

        if (old.exists) return;

        let lineage = {
            chainId: key,
            parentNominationId: null,
            sourceInvitationId: null,
            depth: 1,
        };

        if (d.sourceInvitationId) {
            const token = id(d.sourceInvitationId);
            const invitationRef = db.collection("invitations").doc(token);
            const invitation = await tx.get(invitationRef);
            const inv = invitation.data();

            if (!inv || inv.openedBy !== uid || inv.ownerId === uid ||
                inv.status !== "opened" || !inv.expiresAt ||
                inv.expiresAt.toMillis() <= Date.now() ||
                inv.continuedNominationId) {
                throw new ApiError(
                    "failed-precondition",
                    "Invitation cannot be continued",
                );
            }

            const parent = await tx.get(
                db.collection("nominations").doc(inv.nominationId),
            );

            if (!parent.exists || parent.data().ownerId !== inv.ownerId ||
                parent.data().invitationId !== token) {
                throw new ApiError("failed-precondition", "Invalid parent");
            }

            lineage = {
                chainId: parent.data().chainId || parent.id,
                parentNominationId: parent.id,
                sourceInvitationId: token,
                depth: (parent.data().depth || 1) + 1,
            };

            tx.update(invitationRef, {
                continuedNominationId: key,
                continuedAt: now(),
            });
        }

        tx.create(ref, {
            ...lineage,
            ownerId: uid,
            feedbackId,
            name,
            phone,
            reasons,
            reasonText,
            status: "created",
            createdAt: now(),
        });
    });

    return {id: key};
}

async function savePrediction(uid, d) {
    await limit(uid, "savePrediction", 30);

    const ref = db.collection("nominations").doc(id(d.nominationId));
    const guesses = choices(d.guesses);
    const guessText = str(d.guessText, 1000);

    if (!guesses.length && !guessText) fail();

    await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);

        if (!snap.exists || snap.data().ownerId !== uid) {
            throw new ApiError("permission-denied", "Not your nomination");
        }

        if (snap.data().invitationId) {
            throw new ApiError(
                "failed-precondition",
                "Invitation already created",
            );
        }

        tx.update(ref, {
            guesses,
            guessText,
            status: "predicted",
            updatedAt: now(),
        });
    });

    return {ok: true};
}

async function createInvitation(uid, d) {
    await limit(uid, "createInvitation", 30);

    const ref = db.collection("nominations").doc(id(d.nominationId));

    return db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);

        if (!snap.exists || snap.data().ownerId !== uid) {
            throw new ApiError("permission-denied", "Not your nomination");
        }

        const data = snap.data();

        if (data.invitationId) return {token: data.invitationId};

        if (data.status !== "predicted") {
            throw new ApiError("failed-precondition", "Prediction required");
        }

        const token = randomBytes(24).toString("hex");

        tx.create(db.collection("invitations").doc(token), {
            ownerId: uid,
            nominationId: ref.id,
            status: "created",
            createdAt: now(),
            expiresAt: new Date(Date.now() + 7 * DAY),
        });

        tx.update(ref, {
            invitationId: token,
            status: "invited",
        });

        return {token};
    });
}

async function openInvitation(uid, d) {
    await limit(uid, "openInvitation", 60);

    const ref = db.collection("invitations").doc(id(d.token));

    return db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);

        if (!snap.exists) {
            throw new ApiError("not-found", "Invitation not found");
        }

        const data = snap.data();

        if (!data.expiresAt || data.expiresAt.toMillis() <= Date.now()) {
            throw new ApiError("failed-precondition", "Invitation expired");
        }

        if (data.ownerId === uid) {
            throw new ApiError(
                "failed-precondition",
                "Cannot open your own invitation",
            );
        }

        if (data.openedBy && data.openedBy !== uid) {
            throw new ApiError(
                "permission-denied",
                "Invitation already claimed",
            );
        }

        if (data.status === "created") {
            tx.update(ref, {
                status: "opened",
                openedAt: now(),
                openedBy: uid,
            });
        }

        return {
            status: data.status === "created" ? "opened" : data.status,
        };
    });
}

async function adminDashboard(user) {
    if (user.admin !== true ||
        user.firebase?.sign_in_provider !== "password") {
        throw new ApiError("permission-denied", "Admin required");
    }

    await limit(user.uid, "adminDashboard", 120);

    const names = ["customers", "feedbacks", "nominations", "invitations"];

    const counts = await Promise.all(
        names.map((name) => db.collection(name).count().get()),
    );

    const ratings = await Promise.all(
        [1, 2, 3, 4, 5].map((rating) =>
            db.collection("feedbacks")
                .where("rating", "==", rating)
                .count()
                .get(),
        ),
    );

    const opened = await db.collection("invitations")
        .where("status", "==", "opened")
        .count()
        .get();

    const recent = await db.collection("feedbacks")
        .orderBy("createdAt", "desc")
        .limit(50)
        .get();

    const nominations = await db.collection("nominations")
        .orderBy("createdAt", "desc")
        .limit(50)
        .get();

    const chainRows = await db.collection("nominations")
        .orderBy("createdAt", "desc")
        .limit(501)
        .get();

    return {
        counts: Object.fromEntries(
            names.map((name, index) => [
                name,
                counts[index].data().count,
            ]),
        ),
        chainTruncated: chainRows.size > 500,
        chainRows: chainRows.docs.slice(0, 500).map((s) => {
            const d = s.data();
            return {
                id: s.id,
                chainId: d.chainId || s.id,
                parentNominationId: d.parentNominationId || null,
                depth: d.depth || 1,
                name: d.name,
                status: d.status,
            };
        }),
        ratings: ratings.map((s) => s.data().count),
        opened: opened.data().count,
        feedbacks: recent.docs.map((s) => {
            const d = s.data();
            return {
                id: s.id,
                rating: d.rating,
                text: d.text,
                reasons: d.reasons,
                createdAt: d.createdAt?.toMillis() || null,
            };
        }),
        nominations: nominations.docs.map((s) => {
            const d = s.data();
            return {
                id: s.id,
                name: d.name,
                status: d.status,
                guesses: d.guesses || [],
                createdAt: d.createdAt?.toMillis() || null,
            };
        }),
    };
}

const handlers = {
    saveFeedback: (user, data) => saveFeedback(user.uid, data),
    createNomination: (user, data) => createNomination(user.uid, data),
    savePrediction: (user, data) => savePrediction(user.uid, data),
    createInvitation: (user, data) => createInvitation(user.uid, data),
    openInvitation: (user, data) => openInvitation(user.uid, data),
    adminDashboard: (user) => adminDashboard(user),
};

app.get("/", (req, res) => {
    res.json({ok: true, service: "FRIZER backend"});
});

app.post("/:functionName", async (req, res) => {
    try {
        const name = req.params.functionName;
        const handler = handlers[name];

        if (!handler) {
            throw new ApiError("not-found", "Function not found");
        }

        const user = await getUser(req);
        const result = await handler(user, req.body || {});

        res.json(result);
    } catch (error) {
        const code = error instanceof ApiError ?
            error.code : "internal";

        if (!(error instanceof ApiError)) {
            console.error("Backend error:", error);
        }

        const statusCodes = {
            "invalid-argument": 400,
            "unauthenticated": 401,
            "permission-denied": 403,
            "not-found": 404,
            "failed-precondition": 409,
            "resource-exhausted": 429,
            "internal": 500,
        };

        res.status(statusCodes[code] || 500).json({
            error: {
                code,
                message: error.message || "Internal server error",
            },
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`FRIZER backend listening on port ${PORT}`);
});
