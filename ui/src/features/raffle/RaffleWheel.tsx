import type { LiveRaffleCandidate, LiveRaffleSession } from "@umf/shared/events";
import { Box, Card, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import "./RaffleWheel.css";
import { useLocalization } from "../localization/LocalizationProvider";

const segmentColors = [
  "#7c3aed",
  "#db2777",
  "#ea580c",
  "#ca8a04",
  "#16a34a",
  "#0891b2",
  "#2563eb",
  "#9333ea",
];

function getRemainingMs(session: LiveRaffleSession): number {
  return Math.max(new Date(session.revealAt).getTime() - Date.now(), 0);
}

function getProgressRotation(session: LiveRaffleSession): number {
  const started = new Date(session.startedAt).getTime();
  const now = Date.now();
  if (Number.isNaN(started) || session.durationMs <= 0) return 0;
  const progress = Math.min(Math.max((now - started) / session.durationMs, 0), 1);
  return session.finalRotationDeg * progress;
}

function formatCandidate(candidate: LiveRaffleCandidate): string {
  return `${candidate.title} · ${candidate.submitterName}`;
}

function formatDurationMinutes(value: number | null | undefined): string | null {
  return value ? `${value} min` : null;
}

function buildGradient(candidates: LiveRaffleCandidate[]): string {
  const totalTickets = candidates.reduce((sum, candidate) => sum + candidate.raffleTickets, 0);
  if (totalTickets <= 0) return "conic-gradient(#d4d4d8 0deg 360deg)";

  let cursor = 0;
  const stops = candidates.map((candidate, index) => {
    const sweep = (candidate.raffleTickets / totalTickets) * 360;
    const start = cursor;
    const end = cursor + sweep;
    cursor = end;
    return `${segmentColors[index % segmentColors.length]} ${start.toFixed(3)}deg ${end.toFixed(3)}deg`;
  });

  return `conic-gradient(from -90deg, ${stops.join(", ")})`;
}

export function RaffleWheel({ session }: { session: LiveRaffleSession }) {
  const { t } = useLocalization();
  const [remainingMs, setRemainingMs] = useState(() => getRemainingMs(session));
  const [rotationDeg, setRotationDeg] = useState(() => session.status === "SPINNING" ? getProgressRotation(session) : session.finalRotationDeg);
  const isSpinning = session.status === "SPINNING" && remainingMs > 0;
  const winner = session.candidates.find((candidate) => candidate.movieSubmissionId === session.winnerMovieSubmissionId) ?? null;
  const totalTickets = session.candidates.reduce((sum, candidate) => sum + candidate.raffleTickets, 0);
  const gradient = useMemo(() => buildGradient(session.candidates), [session.candidates]);

  useEffect(() => {
    const nextRemaining = getRemainingMs(session);
    setRemainingMs(nextRemaining);

    if (session.status !== "SPINNING" || nextRemaining <= 0) {
      setRotationDeg(session.finalRotationDeg);
      return;
    }

    setRotationDeg(getProgressRotation(session));
    const frame = window.requestAnimationFrame(() => setRotationDeg(session.finalRotationDeg));
    const interval = window.setInterval(() => {
      setRemainingMs(getRemainingMs(session));
    }, 250);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearInterval(interval);
    };
  }, [session]);

  return (
    <Card.Root p={{ base: 4, md: 6 }} borderColor="ui.border" boxShadow="soft" overflow="hidden" minW={0}>
      <Stack gap={5} align="center" minW={0}>
        <Box textAlign="center" minW={0}>
          <Text color="ui.accent" fontWeight={800} textTransform="uppercase" letterSpacing="0.12em" fontSize="xs">
            {t("Live raffle")}
          </Text>
          <Heading size="lg" mt={2} overflowWrap="anywhere">
            {isSpinning ? t("Spinning for the next movie…") : winner ? t("Raffle winner") : t("Raffle wheel")}
          </Heading>
          <Text color="ui.text" mt={2} overflowWrap="anywhere">
            {t("{{movies}} movie{{moviePlural}} · {{tickets}} ticket{{ticketPlural}}", {
              movies: session.candidates.length,
              moviePlural: session.candidates.length === 1 ? "" : "s",
              tickets: totalTickets,
              ticketPlural: totalTickets === 1 ? "" : "s",
            })}
          </Text>
        </Box>

        <Box className="raffle-wheel-shell" aria-live="polite">
          <Box className="raffle-wheel-pointer" aria-hidden="true" />
          <Box
            className="raffle-wheel"
            style={{
              background: gradient,
              transform: `rotate(${rotationDeg}deg)`,
              transitionDuration: isSpinning ? `${remainingMs}ms` : "0ms",
            }}
            aria-label={isSpinning ? t("Raffle wheel spinning") : winner ? t("Raffle winner is {{winner}}", { winner: formatCandidate(winner) }) : t("Raffle wheel")}
          >
            <Box className="raffle-wheel-center">
              <Text fontWeight={800}>{isSpinning ? "UMF" : t("Winner")}</Text>
            </Box>
          </Box>
        </Box>

        {winner && !isSpinning && (
          <Card.Root bg="ui.accent.bg" borderColor="ui.border" p={4} w="full" maxW="680px" minW={0}>
            <Text fontSize="sm" color="ui.text" fontWeight={700}>
              {t("Selected movie")}
            </Text>
            <Heading size="md" mt={1} overflowWrap="anywhere">{winner.title}</Heading>
            <Text color="ui.text" mt={1} overflowWrap="anywhere">
              {t("Submitted by {{name}}", { name: winner.submitterName })}
              {formatDurationMinutes(winner.durationMinutes) ? ` · ${formatDurationMinutes(winner.durationMinutes)}` : ""}
              {winner.format ? ` · ${winner.format}` : ""}
            </Text>
          </Card.Root>
        )}

        <Stack gap={2} w="full" maxW="760px" minW={0}>
          {session.candidates.map((candidate, index) => (
            <Flex key={candidate.movieSubmissionId} gap={3} align="center" minW={0}>
              <Box
                w="12px"
                h="12px"
                borderRadius="full"
                bg={segmentColors[index % segmentColors.length]}
                flexShrink={0}
              />
              <Text flex={1} minW={0} overflowWrap="anywhere" fontWeight={!isSpinning && candidate.movieSubmissionId === session.winnerMovieSubmissionId ? 800 : 500}>
                {candidate.title}
              </Text>
              <Text color="ui.text.muted" flexShrink={0}>
                {t("{{count}} ticket{{plural}}", { count: candidate.raffleTickets, plural: candidate.raffleTickets === 1 ? "" : "s" })}
              </Text>
            </Flex>
          ))}
        </Stack>
      </Stack>
    </Card.Root>
  );
}
