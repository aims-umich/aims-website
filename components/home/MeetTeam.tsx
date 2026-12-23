import LegacyGround from "./LegacyGround";
import Videos from "@/components/Videos";

// Stub: still the old section. Replace this file with the redesigned section.
export default function MeetTeam() {
  return (
    <LegacyGround>
      <Videos
        title="Meet the "
        highlightedText="Team"
        videoSrc="https://www.youtube.com/embed/bFVfeifJ2kg?si=5decMkFOIjMvNWDx"
        thumbnailSrc="/meet_team.jpg"
        thumbnailAlt="Hero Video"
      />
    </LegacyGround>
  );
}
