import { neon } from "@neondatabase/serverless";
import { Meeting } from "@/types/meeting";

const sql = neon(process.env.DATABASE_URL!);

const ITEMS_PER_PAGE = 5;

export async function getMeetings(
  query: string = "",
  currentPage: number = 1
): Promise<Meeting[]> {
  const offset = (Math.max(1, currentPage) - 1) * ITEMS_PER_PAGE;
  const search = `%${query}%`;

  const rows = query
    ? await sql`
        SELECT
          id,
          TO_CHAR(date, 'YYYY-MM-DD') AS date,
          meeting_type AS type,
          presiding,
          conducting,
          announcements,
          opening_hymn AS "openingHymn",
          opening_prayer AS "openingPrayer",
          ward_business AS "wardBusiness",
          stake_business AS "stakeBusiness",
          sacrament_hymn AS "sacramentHymn",
          speakers,
          musical_numbers AS "musicalNumbers",
          closing_hymn AS "closingHymn",
          closing_prayer AS "closingPrayer"
        FROM meetings
        WHERE
          presiding ILIKE ${search}
          OR conducting ILIKE ${search}
          OR meeting_type ILIKE ${search}
          OR speakers::text ILIKE ${search}
        ORDER BY date DESC
        LIMIT ${ITEMS_PER_PAGE}
        OFFSET ${offset}
      `
    : await sql`
        SELECT
          id,
          TO_CHAR(date, 'YYYY-MM-DD') AS date,
          meeting_type AS type,
          presiding,
          conducting,
          announcements,
          opening_hymn AS "openingHymn",
          opening_prayer AS "openingPrayer",
          ward_business AS "wardBusiness",
          stake_business AS "stakeBusiness",
          sacrament_hymn AS "sacramentHymn",
          speakers,
          musical_numbers AS "musicalNumbers",
          closing_hymn AS "closingHymn",
          closing_prayer AS "closingPrayer"
        FROM meetings
        ORDER BY date DESC
        LIMIT ${ITEMS_PER_PAGE}
        OFFSET ${offset}
      `;

  return rows as unknown as Meeting[];
}

export async function getMeetingsTotalPages(
  query: string = ""
): Promise<number> {
  const search = `%${query}%`;

  const result = query
    ? await sql`
        SELECT COUNT(*) AS total
        FROM meetings
        WHERE
          presiding ILIKE ${search}
          OR conducting ILIKE ${search}
          OR meeting_type ILIKE ${search}
          OR speakers::text ILIKE ${search}
      `
    : await sql`
        SELECT COUNT(*) AS total
        FROM meetings
      `;

  const total = Number(result[0].total);

  return Math.ceil(total / ITEMS_PER_PAGE);
}

export async function getMeetingById(
  id: number
): Promise<Meeting | null> {
  const rows = await sql`
    SELECT
      id,
      TO_CHAR(date, 'YYYY-MM-DD') AS date,
      meeting_type AS type,
      presiding,
      conducting,
      announcements,
      opening_hymn AS "openingHymn",
      opening_prayer AS "openingPrayer",
      ward_business AS "wardBusiness",
      stake_business AS "stakeBusiness",
      sacrament_hymn AS "sacramentHymn",
      speakers,
      musical_numbers AS "musicalNumbers",
      closing_hymn AS "closingHymn",
      closing_prayer AS "closingPrayer"
    FROM meetings
    WHERE id = ${id}
    LIMIT 1
  `;

  return (rows[0] as unknown as Meeting) ?? null;
}

export async function getAllMeetings(): Promise<Meeting[]> {
  return getMeetings("", 1).then(async (firstPage) => {
    const totalPages = await getMeetingsTotalPages();
    if (totalPages <= 1) return firstPage;

    const remainingPages = await Promise.all(
      Array.from(
        { length: totalPages - 1 },
        (_, index) => getMeetings("", index + 2)
      )
    );

    return [...firstPage, ...remainingPages.flat()];
  });
}

export async function getMeetingsByDate(date: string): Promise<Meeting[]> {
  const rows = await sql`
    SELECT
      id,
      TO_CHAR(date, 'YYYY-MM-DD') AS date,
      meeting_type AS type,
      presiding,
      conducting,
      announcements,
      opening_hymn AS "openingHymn",
      opening_prayer AS "openingPrayer",
      ward_business AS "wardBusiness",
      stake_business AS "stakeBusiness",
      sacrament_hymn AS "sacramentHymn",
      speakers,
      musical_numbers AS "musicalNumbers",
      closing_hymn AS "closingHymn",
      closing_prayer AS "closingPrayer"
    FROM meetings
    WHERE date = ${date}::date
    ORDER BY date DESC
  `;

  return rows as unknown as Meeting[];
}

export type MeetingInput = Omit<Meeting, "id">;

export async function createMeeting(data: MeetingInput): Promise<number> {
  const rows = await sql`
    INSERT INTO meetings (
      date, meeting_type, presiding, conducting, announcements,
      opening_hymn, opening_prayer, ward_business, stake_business,
      sacrament_hymn, speakers, musical_numbers,
      closing_hymn, closing_prayer
    )
    VALUES (
      ${data.date}, ${data.type}, ${data.presiding}, ${data.conducting},
      ${JSON.stringify(data.announcements)}::jsonb,
      ${data.openingHymn}, ${data.openingPrayer},
      ${JSON.stringify(data.wardBusiness)}::jsonb,
      ${data.stakeBusiness}, ${data.sacramentHymn},
      ${JSON.stringify(data.speakers)}::jsonb,
      ${JSON.stringify(data.musicalNumbers)}::jsonb,
      ${data.closingHymn}, ${data.closingPrayer}
    )
    RETURNING id
  `;
  return Number(rows[0].id);
}

export async function updateMeeting(
  id: number,
  data: MeetingInput
): Promise<boolean> {
  const rows = await sql`
    UPDATE meetings SET
      date = ${data.date},
      meeting_type = ${data.type},
      presiding = ${data.presiding},
      conducting = ${data.conducting},
      announcements = ${JSON.stringify(data.announcements)}::jsonb,
      opening_hymn = ${data.openingHymn},
      opening_prayer = ${data.openingPrayer},
      ward_business = ${JSON.stringify(data.wardBusiness)}::jsonb,
      stake_business = ${data.stakeBusiness},
      sacrament_hymn = ${data.sacramentHymn},
      speakers = ${JSON.stringify(data.speakers)}::jsonb,
      musical_numbers = ${JSON.stringify(data.musicalNumbers)}::jsonb,
      closing_hymn = ${data.closingHymn},
      closing_prayer = ${data.closingPrayer}
    WHERE id = ${id}
    RETURNING id
  `;
  return rows.length > 0;
}

export async function deleteMeeting(id: number): Promise<boolean> {
  const rows = await sql`
    DELETE FROM meetings WHERE id = ${id} RETURNING id
  `;
  return rows.length > 0;
}
