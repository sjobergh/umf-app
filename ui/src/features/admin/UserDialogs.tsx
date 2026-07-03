import { Box, Button, Dialog, Field, Input, NativeSelect, Stack, Text } from "@chakra-ui/react";
import { Role, type ManagedUser } from "./api";
import type { CreateFormData, EditFormData } from "./userManagementTypes";
import { useLocalization } from "../localization/LocalizationProvider";

export function CreateUserDialog({
  open,
  form,
  submitting,
  onOpenChange,
  onFormChange,
  onSubmit,
}: {
  open: boolean;
  form: CreateFormData;
  submitting: boolean;
  onOpenChange: (open: boolean) => void;
  onFormChange: (form: CreateFormData) => void;
  onSubmit: () => void;
}) {
  const { t } = useLocalization();

  return (
    <Dialog.Root open={open} onOpenChange={({ open: isOpen }) => onOpenChange(isOpen)}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content w={{ base: "100vw", sm: "calc(100vw - 32px)" }} maxW="md" maxH={{ base: "100dvh", sm: "calc(100dvh - 32px)" }} display="flex" flexDirection="column" overflow="hidden" borderRadius={{ base: 0, sm: "xl" }} css={{ "& button, & input:not([type=hidden]), & textarea, & select": { minHeight: "44px", minWidth: "44px" } }}>
          <Dialog.Header>
            <Dialog.Title>{t("Create user")}</Dialog.Title>
          </Dialog.Header>
          <Box display="flex" flexDirection="column" flex={1} minH={0}>
            <Dialog.Body overflowY="auto" flex={1} minH={0}>
              <Stack gap={4}>
                <Field.Root required>
                  <Field.Label>{t("Username")}</Field.Label>
                  <Input
                    value={form.username}
                    onChange={(event) => onFormChange({ ...form, username: event.target.value })}
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>{t("Real name")}</Field.Label>
                  <Input
                    value={form.realname}
                    onChange={(event) => onFormChange({ ...form, realname: event.target.value })}
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label>{t("Role")}</Field.Label>
                  <NativeSelect.Root>
                    <NativeSelect.Field
                      value={form.role}
                      onChange={(event) => {
                        const role = event.target.value === Role.ADMIN ? Role.ADMIN : Role.USER;
                        onFormChange({ ...form, role });
                      }}
                    >
                      <option value={Role.USER}>{t("User")}</option>
                      <option value={Role.ADMIN}>{t("Admin")}</option>
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                  <Field.HelperText>{t("Admins can create, edit and delete users.")}</Field.HelperText>
                </Field.Root>
              </Stack>
            </Dialog.Body>
            <Dialog.Footer flexDirection={{ base: "column-reverse", sm: "row" }} alignItems="stretch" flexShrink={0}>
              <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting} w={{ base: "full", sm: "auto" }}>
                {t("Cancel")}
              </Button>
              <Button colorPalette="umf" onClick={onSubmit} loading={submitting} w={{ base: "full", sm: "auto" }}>
                {t("Create")}
              </Button>
            </Dialog.Footer>
          </Box>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}

export function EditUserDialog({
  open,
  form,
  submitting,
  onOpenChange,
  onFormChange,
  onSubmit,
}: {
  open: boolean;
  form: EditFormData;
  submitting: boolean;
  onOpenChange: (open: boolean) => void;
  onFormChange: (form: EditFormData) => void;
  onSubmit: () => void;
}) {
  const { t } = useLocalization();

  return (
    <Dialog.Root open={open} onOpenChange={({ open: isOpen }) => onOpenChange(isOpen)}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content w={{ base: "100vw", sm: "calc(100vw - 32px)" }} maxW="md" maxH={{ base: "100dvh", sm: "calc(100dvh - 32px)" }} display="flex" flexDirection="column" overflow="hidden" borderRadius={{ base: 0, sm: "xl" }} css={{ "& button, & input:not([type=hidden]), & textarea, & select": { minHeight: "44px", minWidth: "44px" } }}>
          <Dialog.Header>
            <Dialog.Title>{t("Edit user")}</Dialog.Title>
          </Dialog.Header>
          <Box display="flex" flexDirection="column" flex={1} minH={0}>
            <Dialog.Body overflowY="auto" flex={1} minH={0}>
              <Stack gap={4}>
                <Field.Root required>
                  <Field.Label>{t("Username")}</Field.Label>
                  <Input
                    value={form.username}
                    onChange={(event) => onFormChange({ ...form, username: event.target.value })}
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>{t("Real name")}</Field.Label>
                  <Input
                    value={form.realname}
                    onChange={(event) => onFormChange({ ...form, realname: event.target.value })}
                  />
                </Field.Root>
              </Stack>
            </Dialog.Body>
            <Dialog.Footer flexDirection={{ base: "column-reverse", sm: "row" }} alignItems="stretch" flexShrink={0}>
              <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting} w={{ base: "full", sm: "auto" }}>
                {t("Cancel")}
              </Button>
              <Button colorPalette="umf" onClick={onSubmit} loading={submitting} w={{ base: "full", sm: "auto" }}>
                {t("Save")}
              </Button>
            </Dialog.Footer>
          </Box>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}

export function DeleteUserDialog({
  open,
  user,
  submitting,
  onOpenChange,
  onDelete,
}: {
  open: boolean;
  user: ManagedUser | null;
  submitting: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => void;
}) {
  const { t } = useLocalization();

  return (
    <Dialog.Root open={open} onOpenChange={({ open: isOpen }) => onOpenChange(isOpen)}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content w={{ base: "100vw", sm: "calc(100vw - 32px)" }} maxW="md" maxH={{ base: "100dvh", sm: "calc(100dvh - 32px)" }} display="flex" flexDirection="column" overflow="hidden" borderRadius={{ base: 0, sm: "xl" }} css={{ "& button, & input:not([type=hidden]), & textarea, & select": { minHeight: "44px", minWidth: "44px" } }}>
          <Dialog.Header>
            <Dialog.Title>{t("Delete user")}</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body overflowY="auto" flex={1} minH={0}>
            <Text overflowWrap="anywhere">
              {t("Delete")} <Text as="span" fontWeight={700}>{user?.username}</Text>? {t("This action cannot be undone.")}
            </Text>
          </Dialog.Body>
          <Dialog.Footer flexDirection={{ base: "column-reverse", sm: "row" }} alignItems="stretch" flexShrink={0}>
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting} w={{ base: "full", sm: "auto" }}>
              {t("Cancel")}
            </Button>
            <Button colorPalette="red" onClick={onDelete} loading={submitting} w={{ base: "full", sm: "auto" }}>
              {t("Delete")}
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}
