import { Button, Dialog, Text } from "@chakra-ui/react";
import type { ManagedEvent } from "./api";

export function DeleteEventDialog({
  open,
  event,
  submitting,
  onOpenChange,
  onDelete,
}: {
  open: boolean;
  event: ManagedEvent | null;
  submitting: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={({ open: isOpen }) => onOpenChange(isOpen)}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content w={{ base: "100vw", sm: "calc(100vw - 32px)" }} maxW="md" maxH={{ base: "100dvh", sm: "calc(100dvh - 32px)" }} display="flex" flexDirection="column" overflow="hidden" borderRadius={{ base: 0, sm: "xl" }} css={{ "& button, & input:not([type=hidden]), & textarea, & select": { minHeight: "44px", minWidth: "44px" } }}>
          <Dialog.Header>
            <Dialog.Title>Delete event</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body overflowY="auto" flex={1} minH={0}>
            <Text overflowWrap="anywhere">
              Delete <Text as="span" fontWeight={700}>{event?.name}</Text>? This action cannot be undone.
            </Text>
          </Dialog.Body>
          <Dialog.Footer flexDirection={{ base: "column-reverse", sm: "row" }} alignItems="stretch" flexShrink={0}>
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting} w={{ base: "full", sm: "auto" }}>
              Cancel
            </Button>
            <Button colorPalette="red" onClick={onDelete} loading={submitting} w={{ base: "full", sm: "auto" }}>
              Delete
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}
