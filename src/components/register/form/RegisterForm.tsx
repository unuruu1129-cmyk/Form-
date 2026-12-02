"use client";

import { Button } from "../../ui/button";
import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { Stepper } from "../stepper/Stepper";
import { RegisterActions } from "./RegisterActions";
import { RegisterStep } from "../steps/RegisterStep";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, ImportIcon } from "lucide-react";
import { uploadProfileImage, saveProfile } from "@/lib/registrations";
import { Card, CardContent } from "@/components/ui/card";
import { defaults, fields } from "@/components/constants";
import { registrationSchema } from "@/schema/register.schema";
import { clearDraft, loadDraft, saveDraft } from "@/lib/registration-progress";

export const RegisterForm = () => {
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registrationSchema),
    mode: "onChange",
    defaultValues: defaults,
  });

  const [step, setStep] = useState<FormStep | 3>(0);

  const submit = async (values: RegisterValues) => {
    const uploadedImage = values.profileImage;
    const imagePathname = await uploadProfileImage(uploadedImage);

    const { firstName, lastName, email, phoneNumber, dateOfBirth } = values;
    await saveProfile({ firstName, lastName, email, phoneNumber, dateOfBirth, profileImage: imagePathname });

    clearDraft();
    form.reset(defaults);
    setStep(3);
  };

  const startOver = () => {
    setStep(0);
  };

  useEffect(() => {
    const draft = loadDraft();
    if (draft) {
      form.reset({ ...defaults, ...draft.values });
      setStep(draft.step);
    }
  }, []);

  const { isSubmitting } = form.formState;

  const handleBack = () => {
    const previousStep = step === 2 ? 1 : 0;
    setStep(previousStep);
  };

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || step === 3) return;
    if (step === 2) return form.handleSubmit(submit)(event);

    // const valid = await form.trigger(fields[step], { shouldFocus: true });
    // if (!valid) return;

    const nextStep = step === 0 ? 1 : 2;
    saveDraft(nextStep, form.getValues());
    setStep(nextStep);
  };

  return (
    <Card className="relative w-full gap-0 rounded-[20px] border-[#ddc2ff5c] bg-transparent py-0">
      <CardContent className="p-4 sm:p-6">
        <Stepper step={step + 1} />
        <form className="flex flex-col mt-9" onSubmit={handleSubmit}>
          <RegisterStep step={step} form={form} disabled={isSubmitting} />
          {step === 3 ? (
            <Button type="button" onClick={startOver} className="h-11 w-full bg-[#BE94FD] text-[#261432] ">
              Start over <ArrowRight size={16} />
            </Button>
          ) : (
            <RegisterActions step={step} isSubmitting={isSubmitting} onBack={handleBack} />
          )}
        </form>
      </CardContent>
    </Card>
  );
};
