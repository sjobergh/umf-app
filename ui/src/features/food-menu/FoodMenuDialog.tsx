import { Button, Dialog, Field, Input, NativeSelect, Stack, Textarea } from "@chakra-ui/react";
import type { FoodMenuFormState } from "./helpers";
import { mealTypeOptions, normalizeFoodMenuForm } from "./helpers";
import { useLocalization } from "../localization/LocalizationProvider";

export function FoodMenuDialog({
  open,
  title,
  form,
  submitting,
  onOpenChange,
  onFormChange,
  onSubmit,
}: {
  open: boolean;
  title: string;
  form: FoodMenuFormState;
  submitting: boolean;
  onOpenChange: (open: boolean) => void;
  onFormChange: (form: FoodMenuFormState) => void;
  onSubmit: () => void;
}) {
  const { t } = useLocalization();
  const isValid = Boolean(normalizeFoodMenuForm(form));

  return (
    <Dialog.Root open={open} onOpenChange={({ open: isOpen }) => onOpenChange(isOpen)}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content w={{ base: "100vw", sm: "calc(100vw - 32px)" }} maxW="md" maxH={{ base: "100dvh", sm: "calc(100dvh - 32px)" }} display="flex" flexDirection="column" overflow="hidden" borderRadius={{ base: 0, sm: "xl" }} css={{ "& button, & input:not([type=hidden]), & textarea, & select": { minHeight: "44px", minWidth: "44px" } }}>
          <Dialog.Header>
            <Dialog.Title>{title}</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body overflowY="auto" flex={1} minH={0}>
            <Stack gap={4}>
              <Field.Root required>
                <Field.Label>{t("Date")}</Field.Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(event) => onFormChange({ ...form, date: event.target.value })}
                />
              </Field.Root>

              <Field.Root required>
                <Field.Label>{t("Meal")}</Field.Label>
                <NativeSelect.Root>
                  <NativeSelect.Field
                    value={form.mealType}
                    onChange={(event) => onFormChange({ ...form, mealType: event.target.value as FoodMenuFormState["mealType"] })}
                    minH="44px"
                  >
                    {mealTypeOptions.map((option) => (
                      <option key={option.value} value={option.value}>{t(option.label)}</option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Field.Root>

              <Field.Root required>
                <Field.Label>{t("Title")}</Field.Label>
                <Input
                  value={form.title}
                  placeholder={t("Soup buffet")}
                  onChange={(event) => onFormChange({ ...form, title: event.target.value })}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label>{t("Description")}</Field.Label>
                <Textarea
                  value={form.description}
                  rows={5}
                  placeholder={t("Full menu, dietary notes, drinks…")}
                  onChange={(event) => onFormChange({ ...form, description: event.target.value })}
                />
              </Field.Root>
            </Stack>
          </Dialog.Body>
          <Dialog.Footer flexDirection={{ base: "column-reverse", sm: "row" }} alignItems="stretch" flexShrink={0}>
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting} w={{ base: "full", sm: "auto" }}>
              {t("Cancel")}
            </Button>
            <Button colorPalette="umf" onClick={onSubmit} loading={submitting} disabled={!isValid} w={{ base: "full", sm: "auto" }}>
              {t("Save")}
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}
