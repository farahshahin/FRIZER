
export default function NominationProgress({ isArabic = true }) {
    const steps = isArabic
        ? ["الترشيح", "التخمين", "النتيجة"]
        : ["Nomination", "Guess", "Reveal"];

    return (
        <>
            <div className="nomination-progress">
                {steps.map((step, index) => (
                    <div
                        className={`nomination-progress-item ${
                            index === 0 ? "active" : ""
                        }`}
                        key={step}
                    >
                        <div className="nomination-progress-line"></div>

                        <div className="nomination-progress-label">
                            {step}
                        </div>
                    </div>
                ))}
            </div>

            <style>{`
                .nomination-progress {
                    display: flex;
                    align-items: flex-start;
                    justify-content: center;
                    gap: 8px;
                    margin-bottom: 38px;
                }

                .nomination-progress-item {
                    flex: 1;
                    min-width: 0;
                    text-align: center;
                }

                .nomination-progress-line {
                    height: 7px;
                    border-radius: 50px;
                    background: #f1f1f1;
                    margin-bottom: 10px;
                }

                .nomination-progress-item.active
                .nomination-progress-line {
                    background: #ff6900;
                }

                .nomination-progress-label {
                    color: #81766e;
                    font-size: 12px;
                    font-weight: 500;
                }

                .nomination-progress-item.active
                .nomination-progress-label {
                    color: #ff6900;
                    font-weight: 800;
                }

                @media (max-width: 767px) {
                    .nomination-progress {
                        gap: 6px;
                        margin-bottom: 32px;
                    }
                    .nomination-progress-line {
                        height: 5px;
                        margin-bottom: 8px;
                    }
                    .nomination-progress-label {
                        font-size: 10px;
                    }
                }
            `}</style>
        </>
    );
}
