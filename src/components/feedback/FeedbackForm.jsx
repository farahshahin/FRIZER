import {saveFeedback} from "../../services/backend";
import useBackendSubmit from "../../hooks/useBackendSubmit";
import {useRef} from "react";
import {useNavigate,useSearchParams} from "react-router-dom";
import {useState} from "react";
const STARS=[1,2,3,4,5];
import {ChoiceChips,fieldClass,StepShell} from "../common/StepShell";
import {useLanguage} from "../../hooks/useFlowLanguage";
import {useNomination} from "../../hooks/useNomination";
import {createNominationDraft} from "../../lib/nominationDraft";
export default function FeedbackForm() {
  const {run,busy,error}=useBackendSubmit();
  const submissionId=useRef(null);
  const { data, update } = useNomination();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nominationMode = params.get('mode') === 'nomination';
  const { t, lang } = useLanguage();
  const [hover, setHover] = useState(0);

  const rated = data.rating > 0;
  const lit = hover || data.rating;

  const toggleReason = (id) => {
    const on = data.feedbackReasons.includes(id);
    update({
      feedbackReasons: on
        ? data.feedbackReasons.filter((r) => r !== id)
        : [...data.feedbackReasons, id],
    });
  };

  return (
    <StepShell step={nominationMode ? 1 : 0} title={t.feedback.title}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!rated) return;
          run(async () => {
          submissionId.current ??= crypto.randomUUID();
          const result = await saveFeedback({id:submissionId.current,rating:data.rating,reasons:data.feedbackReasons,text:data.feedback},{continueChain: Boolean(data.sourceInvitationId)});
          update({feedbackId:result.id,nominationId:"",feedbackComplete: nominationMode, nominationComplete:false, predictionComplete:false, name:"", phone:"", reasons:[], reasonText:"", guesses:[], guessText:"", nominationDraft:createNominationDraft()});
          navigate(nominationMode ? "/nomination" : "/feedback/success");
          });
        }}
      >
        <div
          role="radiogroup"
          aria-label={t.feedback.rateHint}
          className="flex items-center gap-1 sm:gap-2"
          onMouseLeave={() => setHover(0)}
        >
          {STARS.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={data.rating === n}
              aria-label={t.feedback.starLabel(n)}
              onClick={() => update({ rating: n })}
              onMouseEnter={() => setHover(n)}
              className="rounded-full p-1.5 transition-transform hover:scale-110 active:scale-95 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-primary/25"
            >
              <svg aria-hidden="true" className={"flow-star "+(n<=lit?"lit":"")} width="1em" height="1em" viewBox="0 0 24 24" fill={n<=lit?"currentColor":"none"} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3 2.8 5.7 6.3.9-4.55 4.44 1.07 6.27L12 17.35l-5.62 2.96 1.07-6.27L2.9 9.6l6.3-.9L12 3Z"/></svg>
            </button>
          ))}
        </div>
        <p className="mt-3 text-lg text-muted-foreground sm:text-xl">{t.feedback.rateHint}</p>

        {rated && (
          <div className="animate-pop-in mt-10">
            <h2 className="font-display text-2xl font-black text-foreground sm:text-3xl">
              {t.feedback.why}
            </h2>
            <p className="mt-2 mb-5 text-lg text-muted-foreground">{t.feedback.pick}</p>
            <ChoiceChips
              options={t.feedback.reasons}
              selected={data.feedbackReasons}
              onToggle={toggleReason}
              label={t.feedback.why}
            />

            <label
              htmlFor="feedback"
              className="mt-10 block text-xl font-bold text-foreground sm:text-2xl"
            >
              {t.feedback.more}
            </label>
            <textarea
              id="feedback"
              rows={4}
              value={data.feedback}
              onChange={(e) => update({ feedback: e.target.value })}
              placeholder={t.feedback.placeholder}
              className={`${fieldClass} mt-4 resize-none`}
            />
          </div>
        )}

        {error && <p role="alert" className="text-danger">{error}</p>}
        <button
          type="submit"
          disabled={!rated || busy}
          className="btn-pop mt-8 w-full gap-3 px-10 py-4 text-xl sm:w-auto"
        >
          {t.feedback.submit}
          <i className={lang==="ar"?"bi bi-arrow-left":"bi bi-arrow-right"} aria-hidden="true"/>
        </button>
      </form>
    </StepShell>
  );
}