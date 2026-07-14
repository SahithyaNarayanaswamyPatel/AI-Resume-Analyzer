import React, { useState } from "react";
import { Plus } from "lucide-react";
import { Input } from "../ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { postJob } from "../../services/admin-services/add-job.services";
import { toast } from "../ui/use-toast";
import { useNavigate } from "react-router-dom";

const AddJob = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    companyName: "",
    jobTitle: "",
    jobRole: "",
    jobType: "",
    pay: "",
    expYears: "",
    expMonths: "",
    education: "",
    description: "",
    companyType: "",
    deadline: "",
  });

  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");

  const [questionnaireFocus, setQuestionnaireFocus] = useState([]);
  const [questionnaireInput, setQuestionnaireInput] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSkill = () => {
    if (skillInput && !skills.includes(skillInput)) {
      setSkills((prev) => [...prev, skillInput]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skill) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const handleAddFocus = () => {
    if (questionnaireInput && !questionnaireFocus.includes(questionnaireInput)) {
      setQuestionnaireFocus((prev) => [...prev, questionnaireInput]);
      setQuestionnaireInput("");
    }
  };

  const handleRemoveFocus = (item) => {
    setQuestionnaireFocus(questionnaireFocus.filter((q) => q !== item));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const expParts = [];
    if (formData.expYears && Number(formData.expYears) > 0) {
      expParts.push(`${formData.expYears} years`);
    }
    if (formData.expMonths && Number(formData.expMonths) > 0) {
      expParts.push(`${formData.expMonths} months`);
    }

    const payload = {
      ...formData,
      exp: expParts.join(" "),
      skills: skills.length ? skills : [""],
      questionnaireFocus: questionnaireFocus.length ? questionnaireFocus : [""],
    };

    console.log("🚀 Payload to be submitted:", payload);

    try {
      const res = await postJob(payload);
      toast({ title: "Success", description: res.message || "Job posted!" });
      navigate("/admin/dashboard");
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center text-indigo-900">
              Post a New Job
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputBlock label="Company Name" name="companyName" placeholder="e.g., TechNova" value={formData.companyName} onChange={handleChange} />
                <InputBlock label="Job Title" name="jobTitle" placeholder="e.g., Software Engineer" value={formData.jobTitle} onChange={handleChange} />
                <InputBlock label="Job Role" name="jobRole" placeholder="e.g., Backend Developer" value={formData.jobRole} onChange={handleChange} />
                <InputBlock label="Job Type" name="jobType" placeholder="e.g., Full-Time" value={formData.jobType} onChange={handleChange} />
                <InputBlock label="Pay (per annum)" name="pay" placeholder="e.g., 12-15 LPA" value={formData.pay} onChange={handleChange} />
                <div>
                  <label className="block mb-1">Experience</label>
                  <div className="flex gap-2">
                    <Input name="expYears" placeholder="Years" type="number" min="0" value={formData.expYears} onChange={handleChange} />
                    <select name="expMonths" value={formData.expMonths} onChange={handleChange} className="border rounded-md px-3 py-2 text-sm">
                      <option value="">Months</option>
                      {[...Array(12).keys()].map((m) => (
                        <option key={m} value={m}>{m} months</option>
                      ))}
                    </select>
                  </div>
                </div>
                <InputBlock label="Education" name="education" placeholder="e.g., B.Tech in CS or related" value={formData.education} onChange={handleChange} />
                <InputBlock label="Company Type" name="companyType" placeholder="e.g., Startup" value={formData.companyType} onChange={handleChange} />
                <InputBlock label="Deadline" name="deadline" type="date" placeholder="e.g., 2025-05-15" value={formData.deadline} onChange={handleChange} />
              </div>

              <div>
                <label className="block mb-1">Job Description</label>
                <Textarea
                  name="description"
                  placeholder="Describe responsibilities, tech stack, etc."
                  className="min-h-[100px]"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <TagInput label="Required Skills" value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onAdd={handleAddSkill} tags={skills} onRemove={handleRemoveSkill} />

              <TagInput label="Questionnaire Focus" value={questionnaireInput} onChange={(e) => setQuestionnaireInput(e.target.value)} onAdd={handleAddFocus} tags={questionnaireFocus} onRemove={handleRemoveFocus} />

              <div className="flex justify-end">
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="mr-2 h-4 w-4" /> Post Job
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Reusable Input Field
const InputBlock = ({ label, name, placeholder, value, onChange, type = "text" }) => (
  <div>
    <label className="block mb-1">{label}</label>
    <Input name={name} type={type} placeholder={placeholder} value={value} onChange={onChange} />
  </div>
);

// Reusable Tag Input Field
const TagInput = ({ label, value, onChange, onAdd, tags, onRemove }) => (
  <div>
    <label className="block mb-1">{label}</label>
    <div className="flex gap-2 mt-1">
      <Input value={value} onChange={onChange} placeholder={`Enter ${label.toLowerCase()}`} />
      <Button type="button" onClick={onAdd}>Add</Button>
    </div>
    <div className="mt-2 flex flex-wrap gap-2">
      {tags.map((tag, index) => (
        <span key={index} className="bg-gray-200 text-sm px-3 py-1 rounded-full flex items-center gap-1">
          {tag}
          <button type="button" className="text-gray-600 hover:text-red-600 ml-1" onClick={() => onRemove(tag)}>×</button>
        </span>
      ))}
    </div>
  </div>
);

export default AddJob;
