import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";
import { Alert, Box } from "@mui/material";
import axios from "axios";
import SectionDocumentsEditor from "./SectionDocumentsEditor";
import type { SectionDocumentsData } from "./sectionDocuments.types";
import {
  validateSectionDocuments,
  type SectionDocumentsFormErrors,
} from "./sectionDocuments.validation";
import { hasSectionDocumentsChanges } from "./sectionDocumentsChangeDetection";

export type SectionDocumentsTabHandle = {
  submit: () => Promise<boolean>;
};

type Props = {
  initialValue: SectionDocumentsData;
  onChanges: (changes: boolean) => void;
  onCommitSave: (nextSaved: SectionDocumentsData) => Promise<void>;
  documentsTitle?: string;
  addButtonLabel?: string;
};

const SectionDocumentsTab = forwardRef<SectionDocumentsTabHandle, Props>(
  function SectionDocumentsTab(
    {
      initialValue,
      onChanges,
      onCommitSave,
      documentsTitle = "Documentos",
      addButtonLabel = "Agregar documento",
    },
    ref
  ) {
    const [data, setData] = useState<SectionDocumentsData>(initialValue);
    const [errors, setErrors] = useState<SectionDocumentsFormErrors>({});
    const [saveError, setSaveError] = useState("");

    useEffect(() => {
      setData(initialValue);
      setErrors({});
      setSaveError("");
    }, [initialValue]);

    const changes = useMemo(
      () => hasSectionDocumentsChanges(data, initialValue),
      [data, initialValue]
    );

    useEffect(() => {
      onChanges(changes);
    }, [changes, onChanges]);

    const handleChange = (nextValue: SectionDocumentsData) => {
      setData(nextValue);
      if (saveError || Object.keys(errors).length > 0) {
        const validation = validateSectionDocuments(nextValue);
        if (validation.success) {
          setErrors({});
          setSaveError("");
          return;
        }
        setErrors(validation.errors);
      }
    };

    const validateAndCommit = async (): Promise<boolean> => {
      const validation = validateSectionDocuments(data);
      if (!validation.success) {
        setErrors(validation.errors);
        setSaveError("Revisa los campos obligatorios antes de guardar.");
        return false;
      }

      try {
        setErrors({});
        setSaveError("");
        await onCommitSave(validation.data);
        return true;
      } catch (error: unknown) {
        let message = "No se pudieron guardar los cambios.";
        if (axios.isAxiosError(error)) {
          message = error.response?.data?.message || message;
        }
        setSaveError(message);
        return false;
      }
    };

    useImperativeHandle(ref, () => ({
      submit: validateAndCommit,
    }));

    return (
      <Box>
        {saveError ? (
          <Alert severity="error" sx={{ mb: 3 }}>
            {saveError}
          </Alert>
        ) : null}

        <SectionDocumentsEditor
          value={data}
          onChange={handleChange}
          errors={errors}
          documentsTitle={documentsTitle}
          addButtonLabel={addButtonLabel}
        />
      </Box>
    );
  }
);

export default SectionDocumentsTab;
