export default function NominationDecorations() {
    return (
        <>
            <div
                className="position-absolute top-0 start-0"
                style={{
                    color: "#ff6900",
                    opacity: 0.12,
                    fontSize: 90,
                    transform: "rotate(-15deg)",
                    pointerEvents: "none",
                }}
            >
                ?
            </div>

            <div
                className="position-absolute bottom-0 end-0"
                style={{
                    color: "#ff6900",
                    opacity: 0.15,
                    fontSize: 30,
                    pointerEvents: "none",
                }}
            >
                <i className="bi bi-stars" />
            </div>

            <style>
                {`
          @keyframes nominationFloat {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
          }
        `}
            </style>
        </>
    );
}