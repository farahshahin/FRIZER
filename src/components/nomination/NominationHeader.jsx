
export default function NominationHeader({ isArabic = true }) {
    return (
        <>
            <div className="nomination-heading">
                <h1>
                    {isArabic ? "مين الشخص اللي بتعرف إنه رح يحب FRIZER؟" : "Who do you know that would love FRIZER?"}
                </h1>

                <p>
                    {isArabic ? "اختاره، واحكيلنا ليش حاسس إنه لازم يجربه." : "Nominate someone you think would love the FRIZER experience!"}
                </p>
            </div>

            <style>{`
                .nomination-heading {
                    text-align: center;
                    margin-bottom: 40px;
                }
                .nomination-heading h1 {
                    font-size: clamp(30px, 4vw, 46px);
                    font-weight: 900;
                    line-height: 1.3;
                    letter-spacing: -1px;
                    margin: 0 0 18px;
                    color: #21150f;
                }
                .nomination-heading p {
                    color: #89827c;
                    font-size: 16px;
                    margin: 0;
                    line-height: 1.8;
                }
                @media (max-width: 767px) {
                    .nomination-heading {
                        margin-bottom: 32px;
                    }

                    .nomination-heading h1 {
                        font-size: 30px;
                    }

                    .nomination-heading p {
                        font-size: 14px;
                    }
                }

                @media (max-width: 400px) {
                    .nomination-heading h1 {
                        font-size: 27px;
                    }
                }
            `}</style>
        </>
    );
}
