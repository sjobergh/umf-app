export type ParticipationForm = {
  attendance: string;
  foodParticipation: string;
  participatingDays: string[];
};

export type MovieForm = {
  id?: number;
  title: string;
  imdbId: string;
  format: string;
  durationMinutes: string;
};

export const emptyParticipationForm: ParticipationForm = {
  attendance: "",
  foodParticipation: "",
  participatingDays: [],
};

export const emptyMovieForm: MovieForm = {
  title: "",
  imdbId: "",
  format: "",
  durationMinutes: "",
};
