import {createNomination} from "../services/backend";
import useBackendSubmit from "../hooks/useBackendSubmit";
import {useRef} from "react";

import { useNomination } from "../hooks/useNomination";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import NominationProgress from "../components/nomination/NominationProgress";
import NominationHeader from "../components/nomination/NominationHeader";
import NominationPersonalInfo from "../components/nomination/NominationPersonalInfo";
import NominationReasons from "../components/nomination/NominationReasons";
import NominationStyles from "../components/nomination/NominationStyles";

export default function Nomination() {
    const navigate = useNavigate();
    const { data, update, updateNominationDraft } = useNomination();
    const {run,busy,error}=useBackendSubmit();
    const submissionId=useRef(null);
    const { i18n } = useTranslation();

    const isArabic = i18n.language?.startsWith("ar");

    const [errors, setErrors] = useState({});
    const {name, phone, dialCode, reasons: selectedReasons, reasonText: customReason} = data.nominationDraft;
    const setName = value => updateNominationDraft({name: value});
    const setPhone = value => updateNominationDraft({phone: value});
    const setDialCode = value => updateNominationDraft({dialCode: value});
    const setCustomReason = value => updateNominationDraft({reasonText: value});

    // A saved nomination is immutable in the backend. Start a new flow to
    // nominate again instead of accidentally creating a duplicate on Back.
    if (data.nominationComplete) {
        return <Navigate to={data.predictionComplete ? "/invite" : "/guess"} replace />;
    }

    const steps = isArabic
        ? ["الترشيح", "توقّع رأيه", "الدعوة"]
        : ["Nomination", "Guess their reaction", "Invitation"];

    const reasons = [
        {
            id: "sandwiches",
            text: isArabic ? "بحب الساندويشات" : "Loves sandwiches",
        },
        {
            id: "new-experiences",
            text: isArabic
                ? "بحب يجرب أشياء جديدة"
                : "Loves trying new things",
        },
        {
            id: "taste",
            text: isArabic ? "بيهمه الطعم" : "Cares about taste",
        },
        {
            id: "filling",
            text: isArabic ? "بحب الأكل المشبع" : "Loves filling food",
        },
        {
            id: "not-tried",
            text: isArabic
                ? "لسه ما جرب FRIZER"
                : "Hasn't tried FRIZER yet",
        },
    ];

    const toggleReason = (id) => {
        updateNominationDraft({
            reasons: selectedReasons.includes(id)
                ? selectedReasons.filter((reason) => reason !== id)
                : [...selectedReasons, id],
        });

        setErrors((previous) => ({
            ...previous,
            reasons: "",
        }));
    };

    const validate = () => {
        const newErrors = {};

        if (!name.trim()) {
            newErrors.name = isArabic
                ? "يرجى إدخال اسم الشخص."
                : "Please enter their name.";
        }

        if (!/^\d{9}$/.test(phone)) {
            newErrors.phone = isArabic
                ? "يرجى إدخال رقم WhatsApp صحيح مكوّن من 9 أرقام."
                : "Please enter a valid 9-digit WhatsApp number.";
        }

        if (!selectedReasons.length && !customReason.trim()) {
            newErrors.reasons = isArabic
                ? "اختار سببًا واحدًا على الأقل."
                : "Choose at least one reason.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!validate()) return;

        const nomination = {
            id: submissionId.current ??= crypto.randomUUID(),
            name: name.trim(),
            phone: `${dialCode}${phone}`,
            reasons: selectedReasons,
            customReason: customReason.trim(),
            createdAt: new Date().toISOString(),
        };

        run(async () => {
        const result = await createNomination({id:nomination.id,feedbackId:data.feedbackId,sourceInvitationId:data.sourceInvitationId,name:nomination.name,phone:nomination.phone,reasons:nomination.reasons,reasonText:nomination.customReason});
        update({nominationId:result.id,name: nomination.name, phone: nomination.phone, reasons: nomination.reasons, reasonText: nomination.customReason, nominationComplete: true, predictionComplete: false, guesses: [], guessText: ""});
        navigate("/guess");
        });
    };

    return (
        <main
            className="frizer-nomination"
            dir={isArabic ? "rtl" : "ltr"}
        >
            <NominationStyles />

            <svg
                className="nomination-wave"
                viewBox="0 0 190 65"
                fill="none"
                aria-hidden="true"
            >
                <path
                    d="M-5 32C20 5 38 60 63 32C88 4 105 60 130 32C150 10 165 48 190 22"
                    stroke="#ff6900"
                    strokeWidth="7"
                    strokeLinecap="round"
                />
            </svg>

            <div className="nomination-decoration nomination-question-mark">
                ?
            </div>

            <div className="nomination-decoration nomination-spark">
                <i className="bi bi-stars" />
            </div>

            <div className="nomination-inner">
                <NominationProgress steps={steps} />

                <NominationHeader isArabic={isArabic} />

                <form
                    className="nomination-form"
                    onSubmit={handleSubmit}
                    noValidate
                >
                    <NominationPersonalInfo
                        isArabic={isArabic}
                        name={name}
                        setName={setName}
                        phone={phone}
                        setPhone={setPhone}
                        dialCode={dialCode}
                        setDialCode={setDialCode}
                        errors={errors}
                        setErrors={setErrors}
                    />

                    <NominationReasons
                        isArabic={isArabic}
                        reasons={reasons}
                        selectedReasons={selectedReasons}
                        toggleReason={toggleReason}
                        customReason={customReason}
                        setCustomReason={setCustomReason}
                        errors={errors}
                        setErrors={setErrors}
                    />

                    {error && <p role="alert" className="text-danger">{error}</p>}
                    <button
                        disabled={busy}
                        className="nomination-continue"
                        type="submit"
                    >
                        {isArabic ? "كمّل" : "Continue"}

                        <i
                            className={`bi ${
                                isArabic
                                    ? "bi-arrow-left"
                                    : "bi-arrow-right"
                            } ms-2`}
                        />
                    </button>
                </form>
            </div>
        </main>
    );
}
