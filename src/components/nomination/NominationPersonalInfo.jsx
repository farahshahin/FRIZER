
export default function NominationPersonalInfo({
                                                   isArabic,
                                                   name,
                                                   setName,
                                                   phone,
                                                   setPhone,
                                                   dialCode,
                                                   setDialCode,
                                                   errors,
                                               }) {
    return (
        <>
            <div className="nomination-section">

                <h2 className="nomination-section-title">
                    {isArabic ? "بيانات الشخص" : "Personal Information"}
                </h2>

                {/* Name */}
                <div className="mb-3">
                    <input
                        type="text"
                        className={`nomination-input ${
                            errors.name ? "has-error" : ""
                        }`}
                        placeholder={
                            isArabic ? "اسم الشخص" : "Person's Name"
                        }
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />

                    {errors.name && (
                        <span className="nomination-error">
                            {errors.name}
                        </span>
                    )}
                </div>

                {/* Phone */}
                <div>
                    <div className="nomination-phone-row">

                        <select
                            className="nomination-code"
                            value={dialCode}
                            onChange={(e) => setDialCode(e.target.value)}
                        >
                            <option value="+970">🇵🇸 +970</option>
                            <option value="+972">🇮🇱 +972</option>
                            <option value="+962">🇯🇴 +962</option>
                        </select>

                        <input
                            type="tel"
                            className={`nomination-input nomination-phone ${
                                errors.phone ? "has-error" : ""
                            }`}
                            placeholder={
                                isArabic ? "رقم الهاتف" : "Phone Number"
                            }
                            value={phone}
                            onChange={(e) =>
                                setPhone(e.target.value.replace(/\D/g, "").slice(0, 9))
                            }
                            maxLength={9}
                        />

                    </div>

                    {errors.phone && (
                        <span className="nomination-error">
                            {errors.phone}
                        </span>
                    )}
                </div>
            </div>

            <style>{`
                .nomination-section {
                    margin-bottom: 20px;
                }

                .nomination-section-title {
                    font-size: 26px !important;
                    font-weight: 900 !important;
                    margin-bottom: 18px;
                    color: #21150f;
                }

                .nomination-input {
                    width: 100%;
                    min-height: 64px;
                    border: 1.5px solid #e5d2c0;
                    border-radius: 50px;
                    padding: 0 24px;
                    font-size: 15px;
                    color: #21150f;
                    background: #fff;
                    outline: none;
                    transition: border-color .2s, box-shadow .2s;
                }

                .nomination-input:focus {
                    border-color: #ff6900;
                    box-shadow: 0 0 0 4px rgba(255, 105, 0, .08);
                }

                .nomination-input::placeholder {
                    color: #a9a29c;
                }

                .nomination-phone-row {
                    display: flex;
                    gap: 10px;
                }

                .nomination-code {
                    height: 64px;
                    min-width: 120px;
                    border: 1.5px solid #e5d2c0;
                    border-radius: 50px;
                    background: white;
                    padding: 0 15px;
                    font-size: 14px;
                    outline: none;
                }

                .nomination-phone {
                    flex: 1;
                    min-width: 0;
                }

                .nomination-error {
                    display: block;
                    color: #dc2626;
                    font-size: 13px;
                    font-weight: 600;
                    margin-top: 9px;
                    line-height: 1.7;
                    text-align: start;
                }

                .nomination-input.has-error {
                    border-color: #dc2626;
                }

                @media (max-width: 767px) {
                    .nomination-section-title {
                        font-size: 23px !important;
                    }

                    .nomination-input,
                    .nomination-code {
                        min-height: 56px;
                        height: 56px;
                    }
                }

                @media (max-width: 400px) {
                    .nomination-code {
                        min-width: 100px;
                        padding: 0 8px;
                        font-size: 12px;
                    }

                    .nomination-phone-row {
                        gap: 12px;
                    }
                }
            `}</style>
        </>
    );
}
