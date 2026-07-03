import { Box, Button, Card, Checkbox, Field, Fieldset, Heading, SimpleGrid, Stack, Text, Textarea } from "@chakra-ui/react";
import { formatDate } from "./dashboardHelpers";
import type { ParticipationForm } from "./types";
import { useLocalization } from "../localization/LocalizationProvider";

export function ParticipationCard({
  eventDays,
  form,
  hasParticipation,
  isValid,
  saving,
  onFormChange,
  onDayChecked,
  onSave,
  locked,
}: {
  eventDays: string[];
  form: ParticipationForm;
  hasParticipation: boolean;
  isValid: boolean;
  saving: boolean;
  onFormChange: (form: ParticipationForm) => void;
  onDayChecked: (day: string, checked: boolean) => void;
  onSave: () => void;
  locked: boolean;
}) {
  const { t } = useLocalization();

  return (
    <Card.Root p={{ base: 4, md: 6 }} borderRadius="2xl" bg="ui.surface" borderColor="ui.border" boxShadow="soft" minW={0}>
      <Stack gap={5} minW={0}>
        <Box minW={0}>
          <Heading size="lg" overflowWrap="anywhere">{t("Participation details")}</Heading>
          <Text color="ui.text.muted" mt={1} overflowWrap="anywhere">
            {locked
              ? t("The event is ongoing, so participation details are locked.")
              : t("Fill this first. You can return later to edit your details and selected days.")}
          </Text>
        </Box>

        {locked ? (
          <Stack gap={4}>
            <Card.Root p={4} bg="ui.warning.bg" borderColor="ui.warning.border">
              <Text color="ui.warning.text" overflowWrap="anywhere">{t("Participation editing is closed while the event is ongoing.")}</Text>
            </Card.Root>
            <Box>
              <Text fontWeight={700}>{t("Participating days")}</Text>
              <Text color="ui.text.muted" mt={1} overflowWrap="anywhere">
                {form.participatingDays.length > 0
                  ? form.participatingDays.map(formatDate).join(", ")
                  : t("No participation saved.")}
              </Text>
            </Box>
            <Box>
              <Text fontWeight={700}>{t("Participation details")}</Text>
              <Text color="ui.text.muted" mt={1} whiteSpace="pre-wrap" overflowWrap="anywhere">{form.attendance || "—"}</Text>
            </Box>
            <Box>
              <Text fontWeight={700}>{t("Food details")}</Text>
              <Text color="ui.text.muted" mt={1} whiteSpace="pre-wrap" overflowWrap="anywhere">{form.foodParticipation || "—"}</Text>
            </Box>
          </Stack>
        ) : (
          <>
        <Fieldset.Root invalid={!isValid}>
          <Fieldset.Legend>{t("Participating days")}</Fieldset.Legend>
          <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
            {eventDays.map((day) => (
              <Checkbox.Root
                key={day}
                id={`participation-day-${day}`}
                name="participatingDays"
                value={day}
                checked={form.participatingDays.includes(day)}
                onCheckedChange={(details) => onDayChecked(day, details.checked === true)}
                minH="44px"
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label>{formatDate(day)}</Checkbox.Label>
              </Checkbox.Root>
            ))}
          </SimpleGrid>
          <Fieldset.ErrorText>{t("Select at least one day.")}</Fieldset.ErrorText>
        </Fieldset.Root>

        <Field.Root>
          <Field.Label>{t("Participation details")}</Field.Label>
          <Textarea
            value={form.attendance}
            onChange={(event) => onFormChange({ ...form, attendance: event.target.value })}
            placeholder={t("Arrival time, overnight stay, notes, etc.")}
            rows={4}
          />
        </Field.Root>

        <Field.Root>
          <Field.Label>{t("Food details")}</Field.Label>
          <Textarea
            value={form.foodParticipation}
            onChange={(event) => onFormChange({ ...form, foodParticipation: event.target.value })}
            placeholder={t("Food participation, allergies or dietary notes")}
            rows={3}
          />
        </Field.Root>

        <Button colorPalette="umf" onClick={onSave} loading={saving} disabled={!isValid} w={{ base: "full", sm: "auto" }}>
          {hasParticipation ? t("Update participation") : t("Save participation")}
        </Button>
          </>
        )}
      </Stack>
    </Card.Root>
  );
}
