
export default function NominationReasons({
                                              isArabic,
                                              reasons,
                                              selectedReasons,
                                              toggleReason,
                                              customReason,
                                              setCustomReason,
                                              errors,
                                              setErrors,
                                          }) {
    return (
        <section className="nomination-section">
            <h2 className="nomination-section-title">
                {isArabic ? "سبب الترشيح" : "Reason for nominating"}
            </h2>

            <p className="nomination-reason-subtitle">
                {isArabic ? "ليش اخترته؟" : "Why did you pick them?"}
            </p>

            <div className="nomination-reasons">
                {reasons.map((reason) => {
                    const isSelected = selectedReasons.includes(reason.id);

                    return (
                        <button
                            type="button"
                            key={reason.id}
                            className={`nomination-reason-btn ${
                                isSelected ? "selected" : ""
                            }`}
                            aria-pressed={isSelected}
                            onClick={() => toggleReason(reason.id)}
                        >
                            {reason.text}
                        </button>
                    );
                })}
            </div>

            <textarea
                className="nomination-input nomination-custom-reason"
                value={customReason}
                onChange={(event) => {
                    setCustomReason(event.target.value);
                    setErrors((prev) => ({
                        ...prev,
                        reasons: "",
                    }));
                }}
                placeholder={
                    isArabic
                        ? "أو اكتب سببك بطريقتك... (اختياري)"
                        : "Or tell us in your own words... (optional)"
                }
                aria-label={
                    isArabic ? "سبب إضافي" : "Additional reason"
                }
            />

            {errors.reasons && (
                <span className="nomination-error" role="alert">
                    {errors.reasons}
                </span>
            )}
        </section>
    );
}
