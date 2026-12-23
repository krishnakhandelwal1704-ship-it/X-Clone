export interface NoteRating {
  raterId: string;
  helpful: boolean;
  raterGroup: "A" | "B";
}

export function shouldShowCommunityNote(ratings: NoteRating[]): boolean {
  const groupAHelpful = ratings.some((r) => r.raterGroup === "A" && r.helpful);
  const groupBHelpful = ratings.some((r) => r.raterGroup === "B" && r.helpful);
  const totalHelpful = ratings.filter((r) => r.helpful).length;
  return groupAHelpful && groupBHelpful && totalHelpful >= 2;
}
