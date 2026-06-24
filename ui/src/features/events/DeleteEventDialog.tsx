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
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Delete event</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body>
            <Text>
              Delete <Text as="span" fontWeight={700}>{event?.name}</Text>? This action cannot be undone.
            </Text>
          </Dialog.Body>
          <Dialog.Footer>
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button colorPalette="red" onClick={onDelete} loading={submitting}>
              Delete
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}
