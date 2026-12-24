import { Suspense } from "react";
import { ArrowDown } from "lucide-react";
import { research } from "@/components/home/content";
import MechanismCanvas from "@/components/home/MechanismCanvas";
import JumpLink from "@/components/ui/JumpLink";
import PageHead from "@/components/ui/PageHead";
import { Page } from "@/components/ui/primitives";
import { getProjectsByGroup } from "@/lib/supabase/actions/projects";
import { focusAreas, type ResearchGroup } from "./content";
import FocusAreas, { areaId } from "./FocusAreas";
import { GroupTabs, OtherGroups } from "./GroupNav";
import Projects, { ProjectsLoading } from "./Projects";
import Publications from "./Publications";
import "./group.css";

/** The page of one research group. Everything on it follows from `group`. */
export default function GroupPage({ group }: { group: ResearchGroup }) {
  const areas = focusAreas[group];
  const { title, line, caption } = research.groups.find(({ id }) => id === group)!;

  return (
    <Page>
      <PageHead
        title={`${title} Research Group`}
        intro={line}
        meta={
          <nav aria-label="Research focus areas">
            <ul className="ui-rows groups-index">
              {areas.map((area) => (
                <li key={area.title}>
                  <JumpLink href={`#${areaId(area)}`}>
                    {area.title}
                    <ArrowDown size={18} strokeWidth={1.75} aria-hidden />
                  </JumpLink>
                </li>
              ))}
            </ul>
          </nav>
        }
        visual={
          <div className="groups-schematic">
            <MechanismCanvas scene={group} label={caption} />
            <p className="ui-caption">
              {caption}
              <span>Illustrative</span>
            </p>
          </div>
        }
      />
      <GroupTabs current={group} />
      <FocusAreas areas={areas} />
      <Publications group={group} />
      <Suspense fallback={<ProjectsLoading />}>
        <LiveProjects group={group} />
      </Suspense>
      <OtherGroups current={group} />
    </Page>
  );
}

async function LiveProjects({ group }: { group: ResearchGroup }) {
  return <Projects group={group} initial={await getProjectsByGroup(group)} />;
}
