import { Button, Dialog, Field, Input, NativeSelect, Stack, Textarea } from "@chakra-ui/react";
import type { ManagedUser } from "./activeEventApi";
import type { AttendeeFormState, SubmissionFormState } from "./activeEventHelpers";
import { userLabel } from "./activeEventHelpers";

function UserSelect({
  value,
  users,
  onChange,
}: {
  value: string;
  users: ManagedUser[];
  onChange: (value: string) => void;
}) {
  return (
    <NativeSelect.Root>
      <NativeSelect.Field value={value} onChange={(event) => onChange(event.target.value)} minH="44px">
        <option value="" disabled>Select user</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>{userLabel(user)}</option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  );
}

export function AttendeeDialog({
  open,
  title,
  form,
  users,
  submitting,
  isValid,
  onOpenChange,
  onFormChange,
  onSubmit,
}: {
  open: boolean;
  title: string;
  form: AttendeeFormState;
  users: ManagedUser[];
  submitting: boolean;
  isValid: boolean;
  onOpenChange: (open: boolean) => void;
  onFormChange: (form: AttendeeFormState) => void;
  onSubmit: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={({ open: isOpen }) => onOpenChange(isOpen)}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content w={{ base: "100vw", sm: "calc(100vw - 32px)" }} maxW="md" maxH={{ base: "100dvh", sm: "calc(100dvh - 32px)" }} display="flex" flexDirection="column" overflow="hidden" borderRadius={{ base: 0, sm: "xl" }} css={{ "& button, & input:not([type=hidden]), & textarea, & select": { minHeight: "44px", minWidth: "44px" } }}>
          <Dialog.Header><Dialog.Title>{title}</Dialog.Title></Dialog.Header>
          <Dialog.Body overflowY="auto" flex={1} minH={0}>
            <Stack gap={4}>
              <Field.Root required>
                <Field.Label>User</Field.Label>
                <UserSelect value={form.userId} users={users} onChange={(userId) => onFormChange({ ...form, userId })} />
              </Field.Root>
              <Field.Root required>
                <Field.Label>Participating days</Field.Label>
                <Input
                  value={form.participatingDays}
                  placeholder="2026-07-10, 2026-07-11"
                  onChange={(event) => onFormChange({ ...form, participatingDays: event.target.value })}
                />
                <Field.HelperText>Comma-separated dates or day labels.</Field.HelperText>
              </Field.Root>
              <Field.Root>
                <Field.Label>Attendance notes</Field.Label>
                <Textarea value={form.attendance} onChange={(event) => onFormChange({ ...form, attendance: event.target.value })} />
              </Field.Root>
              <Field.Root>
                <Field.Label>Food participation</Field.Label>
                <Textarea value={form.foodParticipation} onChange={(event) => onFormChange({ ...form, foodParticipation: event.target.value })} />
              </Field.Root>
            </Stack>
          </Dialog.Body>
          <Dialog.Footer flexDirection={{ base: "column-reverse", sm: "row" }} alignItems="stretch" flexShrink={0}>
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting} w={{ base: "full", sm: "auto" }}>Cancel</Button>
            <Button colorPalette="umf" onClick={onSubmit} loading={submitting} disabled={!isValid} w={{ base: "full", sm: "auto" }}>Save</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}

export function SubmissionDialog({
  open,
  title,
  form,
  users,
  submitting,
  isValid,
  onOpenChange,
  onFormChange,
  onSubmit,
}: {
  open: boolean;
  title: string;
  form: SubmissionFormState;
  users: ManagedUser[];
  submitting: boolean;
  isValid: boolean;
  onOpenChange: (open: boolean) => void;
  onFormChange: (form: SubmissionFormState) => void;
  onSubmit: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={({ open: isOpen }) => onOpenChange(isOpen)}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content w={{ base: "100vw", sm: "calc(100vw - 32px)" }} maxW="md" maxH={{ base: "100dvh", sm: "calc(100dvh - 32px)" }} display="flex" flexDirection="column" overflow="hidden" borderRadius={{ base: 0, sm: "xl" }} css={{ "& button, & input:not([type=hidden]), & textarea, & select": { minHeight: "44px", minWidth: "44px" } }}>
          <Dialog.Header><Dialog.Title>{title}</Dialog.Title></Dialog.Header>
          <Dialog.Body overflowY="auto" flex={1} minH={0}>
            <Stack gap={4}>
              <Field.Root required>
                <Field.Label>User</Field.Label>
                <UserSelect value={form.userId} users={users} onChange={(userId) => onFormChange({ ...form, userId })} />
              </Field.Root>
              <Field.Root required>
                <Field.Label>Title</Field.Label>
                <Input value={form.title} onChange={(event) => onFormChange({ ...form, title: event.target.value })} />
              </Field.Root>
              <Field.Root>
                <Field.Label>IMDb ID</Field.Label>
                <Input value={form.imdbId} placeholder="tt1234567" onChange={(event) => onFormChange({ ...form, imdbId: event.target.value })} />
              </Field.Root>
              <Field.Root invalid={form.durationMinutes.trim().length > 0 && (!Number.isInteger(Number(form.durationMinutes)) || Number(form.durationMinutes) <= 0)}>
                <Field.Label>Duration (minutes)</Field.Label>
                <Input type="number" min={1} step={1} value={form.durationMinutes} placeholder="136" onChange={(event) => onFormChange({ ...form, durationMinutes: event.target.value })} />
                <Field.ErrorText>Duration must be a positive whole number.</Field.ErrorText>
              </Field.Root>
              <Field.Root>
                <Field.Label>Format</Field.Label>
                <Input value={form.format} placeholder="Blu-ray, file, 35mm…" onChange={(event) => onFormChange({ ...form, format: event.target.value })} />
              </Field.Root>
            </Stack>
          </Dialog.Body>
          <Dialog.Footer flexDirection={{ base: "column-reverse", sm: "row" }} alignItems="stretch" flexShrink={0}>
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting} w={{ base: "full", sm: "auto" }}>Cancel</Button>
            <Button colorPalette="umf" onClick={onSubmit} loading={submitting} disabled={!isValid} w={{ base: "full", sm: "auto" }}>Save</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}
