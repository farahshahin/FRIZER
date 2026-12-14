import {savePrediction} from "../../services/backend";
import useBackendSubmit from "../../hooks/useBackendSubmit";
import {useNavigate} from "react-router-dom";

import {ChoiceChips,fieldClass,StepShell} from "../common/StepShell";
import {useLanguage} from "../../hooks/useFlowLanguage";
import {useNomination} from "../../context/NominationContext";
export default function PredictionForm() {
  const {run,busy,error}=useBackendSubmit();
  const { data, update } = useNomination();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const who = data.name.trim() || t.guess.friend;

  const toggle = (guess) =>
    update({
      predictionComplete:false,
      guesses: data.guesses.includes(guess)
        ? data.guesses.filter((g) => g !== guess)
        : [...data.guesses, guess],
    });

  return (
    <StepShell
      step={3}
      title={t.guess.title(who)}
      intro={t.guess.intro}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!data.guesses.length && !data.guessText.trim()) return;
          run(async () => {
          await savePrediction({nominationId:data.nominationId,guesses:data.guesses,guessText:data.guessText});
          update({predictionComplete:true});
          navigate("/invite");
          });
        }}
      >
        <ChoiceChips label={t.guess.group} options={t.guess.guesses} selected={data.guesses} onToggle={toggle} />
        <label htmlFor="guess-text" className="visually-hidden">
          {t.guess.textLabel}
        </label>
        <textarea
          id="guess-text"
          rows={3}
          value={data.guessText}
          onChange={(e) => update({ guessText: e.target.value, predictionComplete:false })}
          placeholder={t.guess.textPlaceholder}
          className={`${fieldClass} mt-5 resize-none`}
        />
        {error && <p role="alert" className="text-danger">{error}</p>}
        <button type="submit" disabled={busy || (!data.guesses.length && !data.guessText.trim())} className="btn-pop mt-8 w-full px-10 py-4 text-xl sm:w-auto">
          {t.next}
        </button>
      </form>
    </StepShell>
  );
}