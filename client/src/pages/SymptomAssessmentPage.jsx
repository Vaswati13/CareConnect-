import { PageHeader } from "../components/common/StateViews";
import SymptomAssessmentPanel from "../components/common/SymptomAssessmentPanel";

function SymptomAssessmentPage() {
  return (
    <div className="cc-page">
      <PageHeader
        title="Symptom Assessment"
        subtitle="Use voice or text input to organize your symptoms with AI-assisted intake before seeing a doctor."
      />
      <SymptomAssessmentPanel showHistory />
    </div>
  );
}

export default SymptomAssessmentPage;
