import { Box, Button, Card, Checkbox, Field, Fieldset, Heading, SimpleGrid, Stack, Text, Textarea } from "@chakra-ui/react";
import { formatDate } from "./dashboardHelpers";
import type { ParticipationForm } from "./types";

export function ParticipationCard({
  eventDays,
  form,
  hasParticipation,
  isValid,
  saving,
  onFormChange,
  onDayChecked,
  onSave,
}: {
  eventDays: string[];
  form: ParticipationForm;
  hasParticipation: boolean;
  isValid: boolean;
  saving: boolean;
  onFormChange: (form: ParticipationForm) => void;
  onDayChecked: (day: string, checked: boolean) => void;
  onSave: () => void;
}) {
  return (
    <Card.Root p={6} borderRadius="2xl" bg="ui.surface" borderColor="ui.border" boxShadow="soft">
      <Stack gap={5}>
        <Box>
          <Heading size="lg">Participation details</Heading>
          <Text color="ui.text.muted" mt={1}>
            Fill this first. You can return later to edit your details and selected days.
          </Text>
        </Box>

        <Fieldset.Root invalid={!isValid}>
          <Fieldset.Legend>Participating days</Fieldset.Legend>
          <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
            {eventDays.map((day) => (
              <Checkbox.Root
                key={day}
                id={`participation-day-${day}`}
                name="participatingDays"
                value={day}
                checked={form.participatingDays.includes(day)}
                onCheckedChange={(details) => onDayChecked(day, details.checked === true)}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label>{formatDate(day)}</Checkbox.Label>
              </Checkbox.Root>
            ))}
          </SimpleGrid>
          <Fieldset.ErrorText>Select at least one day.</Fieldset.ErrorText>
        </Fieldset.Root>

        <Field.Root>
          <Field.Label>Participation details</Field.Label>
          <Textarea
            value={form.attendance}
            onChange={(event) => onFormChange({ ...form, attendance: event.target.value })}
            placeholder="Arrival time, overnight stay, notes, etc."
            rows={4}
          />
        </Field.Root>

        <Field.Root>
          <Field.Label>Food details</Field.Label>
          <Textarea
            value={form.foodParticipation}
            onChange={(event) => onFormChange({ ...form, foodParticipation: event.target.value })}
            placeholder="Food participation, allergies or dietary notes"
            rows={3}
          />
        </Field.Root>

        <Button colorPalette="umf" onClick={onSave} loading={saving} disabled={!isValid}>
          {hasParticipation ? "Update participation" : "Save participation"}
        </Button>
      </Stack>
    </Card.Root>
  );
}
