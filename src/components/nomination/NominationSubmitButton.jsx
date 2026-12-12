
export default function NominationSubmitButton({ label }) {
    return (
        <button
            type="submit"
            className="btn w-100 fw-bold d-flex align-items-center justify-content-center gap-2"
            style={{
                background: "#FF6900",
                color: "#fff",
                border: "none",
                borderRadius: "16px",
                padding: "16px 22px",
                fontSize: "16px",
                boxShadow: "0 7px 18px rgba(255,105,0,0.22)",
                transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.background = "#E85D00";
                e.currentTarget.style.boxShadow =
                    "0 10px 24px rgba(255,105,0,0.3)";
                e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.background = "#FF6900";
                e.currentTarget.style.boxShadow =
                    "0 7px 18px rgba(255,105,0,0.22)";
                e.currentTarget.style.transform = "translateY(0)";
            }}
        >
            {label}
            <i className="bi bi-arrow-left" />
        </button>
    );
}
