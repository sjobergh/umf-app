import { Box, Button, Dialog, Field, Input, Stack, Text, Textarea } from "@chakra-ui/react";
import type { EventFormInput } from "./api";
import { isFormValid } from "./eventManagementUtils";
import { useLocalization } from "../localization/LocalizationProvider";

export function EventDialog({
  title,
  open,
  form,
  submitting,
  submitLabel,
  onOpenChange,
  onFormChange,
  onSubmit,
}: {
  title: string;
  open: boolean;
  form: EventFormInput;
  submitting: boolean;
  submitLabel: string;
  onOpenChange: (open: boolean) => void;
  onFormChange: (form: EventFormInput) => void;
  onSubmit: () => void;
}) {
  const { t } = useLocalization();

  return (
    <Dialog.Root open={open} onOpenChange={({ open: isOpen }) => onOpenChange(isOpen)}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content w={{ base: "100vw", sm: "calc(100vw - 32px)" }} maxW="md" maxH={{ base: "100dvh", sm: "calc(100dvh - 32px)" }} display="flex" flexDirection="column" overflow="hidden" borderRadius={{ base: 0, sm: "xl" }} css={{ "& button, & input:not([type=hidden]), & textarea, & select": { minHeight: "44px", minWidth: "44px" } }}>
          <Dialog.Header>
            <Dialog.Title>{title}</Dialog.Title>
          </Dialog.Header>
          <Box display="flex" flexDirection="column" flex={1} minH={0}>
            <Dialog.Body overflowY="auto" flex={1} minH={0}>
              <Stack gap={4}>
                <Field.Root required>
                  <Field.Label>{t("Name")}</Field.Label>
                  <Input
                    value={form.name}
                    onChange={(event) => onFormChange({ ...form, name: event.target.value })}
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label>{t("Description")}</Field.Label>
                  <Textarea
                    value={form.description ?? ""}
                    onChange={(event) =>
                      onFormChange({ ...form, description: event.target.value })
                    }
                    rows={3}
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>{t("Start date")}</Field.Label>
                  <Input
                    type="datetime-local"
                    value={form.startDate}
                    onChange={(event) => onFormChange({ ...form, startDate: event.target.value })}
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>{t("End date")}</Field.Label>
                  <Input
                    type="datetime-local"
                    value={form.endDate}
                    onChange={(event) => onFormChange({ ...form, endDate: event.target.value })}
                  />
                </Field.Root>

                <Field.Root>
                  <Box as="label" display="inline-flex" alignItems="center" gap={2} minH="44px" cursor="pointer">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(event) =>
                        onFormChange({
                          ...form,
                          active: event.target.checked,
                          ongoing: event.target.checked ? form.ongoing : false,
                        })
                      }
                      style={{ width: "44px", height: "44px", flexShrink: 0 }}
                    />
                    <Text>{t("Active event")}</Text>
                  </Box>
                  <Field.HelperText>{t("Only one event can be active at a time.")}</Field.HelperText>
                </Field.Root>

                <Field.Root>
                  <Box as="label" display="inline-flex" alignItems="center" gap={2} minH="44px" cursor={form.active ? "pointer" : "not-allowed"} opacity={form.active ? 1 : 0.6}>
                    <input
                      type="checkbox"
                      checked={form.active && form.ongoing}
                      disabled={!form.active}
                      onChange={(event) => onFormChange({ ...form, ongoing: event.target.checked })}
                      style={{ width: "44px", height: "44px", flexShrink: 0 }}
                    />
                    <Text>{t("Ongoing")}</Text>
                  </Box>
                  <Field.HelperText>{t("When ongoing, regular users cannot edit participation or movie submissions.")}</Field.HelperText>
                </Field.Root>
              </Stack>
            </Dialog.Body>
            <Dialog.Footer flexDirection={{ base: "column-reverse", sm: "row" }} alignItems="stretch" flexShrink={0}>
              <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting} w={{ base: "full", sm: "auto" }}>
                {t("Cancel")}
              </Button>
              <Button
                colorPalette="umf"
                onClick={onSubmit}
                loading={submitting}
                disabled={!isFormValid(form)}
                w={{ base: "full", sm: "auto" }}
              >
                {submitLabel}
              </Button>
            </Dialog.Footer>
          </Box>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}
