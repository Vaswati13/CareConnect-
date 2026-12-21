import { PageHeader } from "../components/common/StateViews";
import SymptomAssessmentPanel from "../components/common/SymptomAssessmentPanel";

function AISymptomSuggestionsPage() {
  return (
    <div className="cc-page">
      <PageHeader
        title="AI Symptom Suggestions"
        subtitle="Describe how you feel and get AI-assisted suggestions and follow-up questions to organize your symptoms."
      />
      <SymptomAssessmentPanel showHistory />
    </div>
  );
}

export default AISymptomSuggestionsPage;
