export default function NominationStyles() {
    return (
        <style>{`
            .frizer-nomination {
                min-height: calc(100vh - 70px);
                background: #fff;
                color: #21150f;
                padding: 55px 20px 90px;
                font-family: inherit;
                position: relative;
                overflow: hidden;
            }

            .frizer-nomination * {
                box-sizing: border-box;
            }

            .nomination-inner {
                max-width: 600px;
                margin: 0 auto;
                position: relative;
                z-index: 2;
            }

           

            .nomination-heading {
                text-align: center;
                margin-bottom: 10px;
            }

            .nomination-heading h1 {
                font-size: clamp(30px, 4vw, 46px);
                font-weight: 900;
                line-height: 1.3;
                letter-spacing: -1px;
                margin: 0 0 10px;
                color: #21150f;
            }

            .nomination-heading p {
                color: #89827c;
                font-size: 16px;
                margin: 0;
                line-height: 1.8;
            }

            .nomination-form {
                width: 100%;
            }

            .nomination-section {
                margin-bottom: 35px;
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

            .nomination-reason-subtitle {
                color: #8b8179;
                font-size: 14px;
                margin-top: -8px;
                margin-bottom: 18px;
            }

            .nomination-reasons {
                display: flex;
                flex-wrap: wrap;
                gap: 13px;
            }
            .nomination-reason-btn {
                border: 2px solid #ead8c7;
                border-radius: 50px;
                background: #fff;
                color: #21150f;
                padding: 16px 24px;
                font-size: 14px;
                font-weight: 800;
                cursor: pointer;
                box-shadow: 0 3px 0 rgba(220, 198, 177, .25);
                transition:
                    background .2s,
                    color .2s,
                    border-color .2s,
                    box-shadow .2s,
                    transform .2s;
                outline: none;
            }

            /* Hover */
            .nomination-reason-btn:hover {
                border-color: #ff6900;
                transform: translateY(-2px);
            }
            .nomination-reason-btn.selected {
                background: #ff6900;
                color: #fff;
                border-color: #ff6900;
                box-shadow:
                    0 5px 0 #cf5100,
                    0 8px 15px rgba(255, 105, 0, .22);
                transform: translateY(-1px);
            }
            .nomination-reason-btn.selected:hover {
                background: #ed6100;
                border-color: #ed6100;
            }

            .nomination-reason-btn:focus-visible {
                outline: 3px solid rgba(255, 105, 0, .3);
                outline-offset: 4px;
            }
            .nomination-custom-reason {
                margin-top: 18px;
                min-height: 110px;
                height: auto;
                padding: 20px 24px;
                resize: vertical;
                border-radius: 28px;
            }
            .nomination-continue {
                width: 100%;
                min-height: 62px;
                background: #ff6900;
                color: #fff;
                border: none;
                border-radius: 50px;
                font-size: 17px;
                font-weight: 800;
                cursor: pointer;
                margin-top: 12px;
                box-shadow:
                    0 7px 0 #d95300,
                    0 12px 25px rgba(255, 105, 0, .25);
                transition:background .2s,transform .2s,box-shadow .2s;
            }

            .nomination-continue:hover {
                background: #e85f00;
                transform: translateY(-2px);
                box-shadow:
                    0 9px 0 #bd4800,
                    0 16px 30px rgba(255, 105, 0, .3);
            }

            .nomination-continue:active {
                transform: translateY(3px);
                box-shadow:
                    0 3px 0 #bd4800,
                    0 6px 12px rgba(255, 105, 0, .2);
            }

            .nomination-decoration {
                position: absolute;
                pointer-events: none;
                color: #ff6900;
                opacity: .2;
            }

            .nomination-question-mark {
                top: 100px;
                left: 12%;
                font-size: 65px;
                font-weight: 900;
            }

            .nomination-spark {
                top: 155px;
                right: 3%;
                font-size: 45px;
                color: #ff6900;
                opacity: .8;
            }

            .nomination-wave {
                position: absolute;
                left: -15px;
                top: 35px;
                width: 190px;
                opacity: .35;
                pointer-events: none;
            }

            @media (max-width: 767px) {
                .frizer-nomination {
                    padding: 35px 18px 65px;
                }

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

                .nomination-heading {
                    margin-bottom: 32px;
                }

                .nomination-heading h1 {
                    font-size: 30px;
                }

                .nomination-heading p {
                    font-size: 14px;
                }

                .nomination-section-title {
                    font-size: 23px !important;
                }

                .nomination-input,
                .nomination-code {
                    min-height: 56px;
                    height: 56px;
                }

                .nomination-custom-reason {
                    height: auto;
                    min-height: 110px;
                }

                .nomination-reasons {
                    gap: 11px;
                }

                .nomination-reason-btn {
                    padding: 14px 17px;
                    font-size: 12px;
                }

                .nomination-question-mark {
                    left: 2%;
                    top: 115px;
                    font-size: 40px;
                }

                .nomination-spark {
                    right: 2%;
                    top: 160px;
                    font-size: 27px;
                }

                .nomination-wave {
                    width: 120px;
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

                .nomination-heading h1 {
                    font-size: 27px;
                }
            }
        `}</style>
    );
}
