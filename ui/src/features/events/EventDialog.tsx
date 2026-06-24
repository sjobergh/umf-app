import { Box, Button, Dialog, Field, Input, Stack, Text, Textarea } from "@chakra-ui/react";
import type { EventFormInput } from "./api";
import { isFormValid } from "./eventManagementUtils";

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
  return (
    <Dialog.Root open={open} onOpenChange={({ open: isOpen }) => onOpenChange(isOpen)}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>{title}</Dialog.Title>
          </Dialog.Header>
          <Box>
            <Dialog.Body>
              <Stack gap={4}>
                <Field.Root required>
                  <Field.Label>Name</Field.Label>
                  <Input
                    value={form.name}
                    onChange={(event) => onFormChange({ ...form, name: event.target.value })}
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label>Description</Field.Label>
                  <Textarea
                    value={form.description ?? ""}
                    onChange={(event) =>
                      onFormChange({ ...form, description: event.target.value })
                    }
                    rows={3}
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>Start date</Field.Label>
                  <Input
                    type="datetime-local"
                    value={form.startDate}
                    onChange={(event) => onFormChange({ ...form, startDate: event.target.value })}
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>End date</Field.Label>
                  <Input
                    type="datetime-local"
                    value={form.endDate}
                    onChange={(event) => onFormChange({ ...form, endDate: event.target.value })}
                  />
                </Field.Root>

                <Field.Root>
                  <label>
                    <Stack direction="row" gap={2} align="center">
                      <input
                        type="checkbox"
                        checked={form.active}
                        onChange={(event) => onFormChange({ ...form, active: event.target.checked })}
                      />
                      <Text>Active event</Text>
                    </Stack>
                  </label>
                  <Field.HelperText>Only one event can be active at a time.</Field.HelperText>
                </Field.Root>
              </Stack>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button
                colorPalette="umf"
                onClick={onSubmit}
                loading={submitting}
                disabled={!isFormValid(form)}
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
