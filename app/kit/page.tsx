import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown, FileText, Mail } from "lucide-react";
import { newsItems } from "@/data/news";
import { datasetItems, pyMAISEItems, softwareItems } from "@/data/software-datasets";
import { teamMembers } from "@/data/members";
import { AdminButton } from "@/components/admin/AdminWrapper";
import Bone from "@/components/ui/Bone";
import {
  FieldGroup,
  FieldPair,
  FieldStack,
  ImageField,
  TextArea,
  TextField,
  UploadButton,
} from "@/components/ui/Fields";
import Folded from "@/components/ui/Folded";
import PageHead from "@/components/ui/PageHead";
import {
  BackLink,
  EmptyState,
  Fact,
  Facts,
  IconButton,
  IconLink,
  More,
  Tags,
} from "@/components/ui/parts";
import { Prose, PullQuote, Testimonial } from "@/components/ui/Prose";
import { Record, RecordBones, RecordGroup, Records } from "@/components/ui/Records";
import TabSet from "@/components/ui/TabSet";
import {
  Button,
  ButtonLink,
  Frame,
  GlyphLink,
  Ledger,
  Page,
  Plate,
  Section,
  SectionHead,
  TextButton,
  TextLink,
} from "@/components/ui/primitives";
import {
  AdminDemo,
  DialogDemo,
  DisclosureDemo,
  FieldsDemo,
  PagesDemo,
  ResearchDemo,
  WheelDemo,
} from "./demos";

export const metadata: Metadata = {
  title: "Kit",
  description: "Every shared component of the site, in every state.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

const member = teamMembers.find((person) => person.slug === "abkamal") ?? teamMembers[0];
const people = teamMembers.filter((person) => person.imageUrl).slice(0, 8);
const datasets = [softwareItems[0], pyMAISEItems[1], datasetItems[0]];
const stories = newsItems.slice(0, 3);

/** The name of a part of this page. */
const Name = ({ id, children }: { id: string; children: string }) => (
  <h2 id={id} className="ui-title">
    {children}
  </h2>
);

/** What the example under it shows. */
const Note = ({ children }: { children: string }) => <p className="ui-label kit-note">{children}</p>;

const Portrait = ({ src, sizes = "300px" }: { src: string; sizes?: string }) => (
  <Frame>
    <Image src={src} alt="" fill sizes={sizes} />
  </Frame>
);

/** A logo in place of a photo keeps its shape and needs white under it. */
const StoryPicture = ({ src, sizes }: { src: string; sizes: string }) => {
  const Sheet = src.startsWith("/software-datasets/") ? Plate : Frame;
  return (
    <Sheet>
      <Image src={src} alt="" fill sizes={sizes} />
    </Sheet>
  );
};

export default function KitPage() {
  return (
    <Page className="kit">
      <PageHead
        id="kit-title"
        title="Kit"
        intro="Every shared component of the site, in every state, with real lab content. Build pages from these before writing new classes."
        meta={
          <Facts>
            <Fact name="Code">components/ui</Fact>
            <Fact name="Styles">components/ui/ui.css</Fact>
            <Fact name="Rules">DESIGN.md</Fact>
          </Facts>
        }
      />

      <Section labelledBy="kit-head" pad>
        <Ledger name={<Name id="kit-head">Page head</Name>}>
          <p className="ui-body">
            With an intro and links, with a picture beside it, with a photo to the edge of the page,
            with a picture behind it, with a headline for a title, and with only a list of its parts
            and an admin&apos;s button. The title starts at the same height in all of them.
          </p>
        </Ledger>
      </Section>
      <PageHead
        id="kit-head-1"
        title="Research Directory"
        intro="Explore our lab's publications and current research projects across our three main focus areas: Reactors, Controls, and Computing."
        actions={
          <>
            <ButtonLink href="https://scholar.google.com/citations?user=G2zrIPUAAAAJ&hl=en">
              Google Scholar
            </ButtonLink>
            <ButtonLink href="https://www.researchgate.net/profile/Majdi-Radaideh">
              ResearchGate
            </ButtonLink>
          </>
        }
      />
      <hr className="kit-rule" />
      <PageHead
        id="kit-head-2"
        title="Software & Datasets"
        intro="We believe in open science and strive to make all our codes, data, and journal publications freely available whenever there are no sponsor or export control restrictions."
        actions={
          <ButtonLink href="https://github.com/aims-umich" primary>
            Visit Our GitHub
          </ButtonLink>
        }
        visual={
          <Plate className="kit-figure">
            <Image src="/software-datasets/pymaise.png" alt="The pyMAISE logo" fill sizes="50vw" />
          </Plate>
        }
      />
      <hr className="kit-rule" />
      <PageHead
        id="kit-head-5"
        title="Member Directory"
        intro="Our group follows a hierarchy where our students step up to support Majdi in administering AIMS."
        photo={<Image src="/group_photo.jpg" alt="The members of the lab" fill sizes="50vw" />}
      />
      <hr className="kit-rule" />
      <PageHead
        id="kit-head-3"
        title={member.name}
        back={<BackLink href="/members">Back to Team</BackLink>}
        intro={member.role}
        behind={<Image src="/heroImages/oferdem.jpg" alt="" fill sizes="100vw" />}
      />
      <hr className="kit-rule" />
      <PageHead
        id="kit-head-4"
        long
        title={stories[1].title}
        back={<BackLink href="/news">Back to News</BackLink>}
        meta={
          <div className="ui-record-meta">
            <span>{stories[1].date}</span>
            <span>Reactors</span>
          </div>
        }
      />
      <hr className="kit-rule" />
      <PageHead
        id="kit-head-6"
        title="Latest News"
        admin={<AdminButton position="header" variant="add" label="Add" />}
        meta={
          <ul className="ui-rows ui-index">
            <li>
              <a href="#kit-records">
                Records
                <span>9 examples</span>
                <ArrowDown size={18} strokeWidth={1.75} aria-hidden />
              </a>
            </li>
            <li>
              <a href="#kit-prose">
                Prose
                <ArrowDown size={18} strokeWidth={1.75} aria-hidden />
              </a>
            </li>
          </ul>
        }
        visual={
          <Frame className="kit-figure">
            <Image src="/group_photo.jpg" alt="" fill sizes="50vw" />
          </Frame>
        }
      />

      <Section labelledBy="kit-type" pad>
        <SectionHead
          heading={
            <h2 id="kit-type" className="ui-heading">
              Section heading
            </h2>
          }
        >
          <p className="ui-body">
            A SectionHead. The intro starts at the middle of the page, on the first line of the
            heading, as it does on the home page.
          </p>
        </SectionHead>
        <div className="ui-wrap kit-stack">
          <h3 className="ui-title">Title, in a name column</h3>
          <h3 className="ui-subheading">Subheading, for a story or a list</h3>
          <h3 className="ui-row-title">Row title, for one record in a list of many</h3>
          <p className="ui-lead">Lead, for the opening statement of a section.</p>
          <p className="ui-body">Body, for intros and descriptions.</p>
          <p>Base, for everything else.</p>
          <p className="ui-label">Label</p>
          <p className="ui-caption">Caption</p>
          <div className="ui-actions">
            <ButtonLink href="/research" primary>
              Primary
            </ButtonLink>
            <ButtonLink href="/research">Secondary</ButtonLink>
            <Button disabled>Not available</Button>
            <Button primary busy>
              Saving...
            </Button>
            <Button danger>Delete</Button>
            <ButtonLink small href="/research">
              Small
            </ButtonLink>
            <IconButton label="Send an email">
              <Mail size={20} strokeWidth={1.75} aria-hidden />
            </IconButton>
            <IconButton small disabled label="Not available">
              <Mail size={20} strokeWidth={1.75} aria-hidden />
            </IconButton>
            <IconButton quiet label="Quiet">
              <Mail size={19} strokeWidth={1.75} aria-hidden />
            </IconButton>
          </div>
          <div className="kit-links">
            <TextLink href="/news">Read more</TextLink>
            <TextLink href="https://github.com/aims-umich">Visit link</TextLink>
            <TextButton small>All years</TextButton>
            <GlyphLink
              href="https://github.com/aims-umich"
              icon={<FileText size={17} strokeWidth={1.75} aria-hidden />}
            >
              Paper
            </GlyphLink>
            <BackLink href="/news">Back to News</BackLink>
          </div>
        </div>
      </Section>

      <Section labelledBy="kit-directory" ground="deep">
        <div className="kit-above">
          <Ledger name={<Name id="kit-directory">Directory</Name>}>
            <p className="ui-body">
              A search field, filters, a view switch and a count, over Records in groups. The bar
              and the name of the group stay in view while the list scrolls.
            </p>
          </Ledger>
        </div>
        <ResearchDemo />
      </Section>

      <Section labelledBy="kit-records" pad>
        <Ledger name={<Name id="kit-records">Records</Name>}>
          <p className="ui-body">
            The same rows for data, stories and people. Only the shape of the picture and the parts
            that are filled in differ.
          </p>
        </Ledger>
        <div className="ui-wrap kit-stack">
          <Note>Software and datasets</Note>
          <Records shape="figure" label="Software and datasets">
            {datasets.map((item) => (
              <Record
                key={item.id}
                title={item.title}
                meta={[item.year, item.category, "size" in item && item.size]}
                media={
                  <Plate>
                    <Image
                      src={"logoUrl" in item ? item.logoUrl : item.imageUrl}
                      alt=""
                      fill
                      sizes="340px"
                    />
                  </Plate>
                }
                actions={
                  <>
                    {"githubUrl" in item && (
                      <ButtonLink small href={item.githubUrl} about={item.title}>
                        GitHub
                      </ButtonLink>
                    )}
                    {"inputDownloadUrl" in item && item.inputDownloadUrl && (
                      <ButtonLink small href={item.inputDownloadUrl} about={item.title}>
                        Download Input
                      </ButtonLink>
                    )}
                    {"outputDownloadUrl" in item && item.outputDownloadUrl && (
                      <ButtonLink small href={item.outputDownloadUrl} about={item.title}>
                        Download Output
                      </ButtonLink>
                    )}
                    {"downloadUrl" in item && item.downloadUrl && (
                      <ButtonLink small href={item.downloadUrl} about={item.title}>
                        Download
                      </ButtonLink>
                    )}
                    {item.paperUrl && (
                      <ButtonLink small href={item.paperUrl} about={item.title}>
                        Paper
                      </ButtonLink>
                    )}
                    {item.documentationUrl && (
                      <ButtonLink small href={item.documentationUrl} about={item.title}>
                        Docs
                      </ButtonLink>
                    )}
                  </>
                }
              >
                <p>{item.description}</p>
                {"technologies" in item && <Tags items={item.technologies} label="Technologies" />}
                <More label="Learn More" about={`about ${item.title}`}>
                  {item.longDescription}
                </More>
              </Record>
            ))}
          </Records>

          <Note>News, each a link as a whole</Note>
          <Records shape="photo" label="News">
            {stories.map((item) => (
              <Record
                key={item.id}
                title={item.title}
                href={`/news/${item.slug}`}
                meta={[item.date, item.category]}
                media={<StoryPicture src={item.imageUrl} sizes="340px" />}
                admin={item === stories[2] && <AdminButton position="top-right" label="Edit News" />}
              >
                {item.excerpt && <p>{item.excerpt}</p>}
              </Record>
            ))}
            <Record
              title="A row without a picture, a date or a link"
              admin={<AdminButton position="top-right" label="Edit News" />}
            />
          </Records>

          <Note>News in a grid</Note>
          <Records view="grid" shape="photo" label="News in a grid">
            {stories.map((item) => (
              <Record
                key={item.id}
                title={item.title}
                href={`/news/${item.slug}`}
                meta={[item.date]}
                media={<StoryPicture src={item.imageUrl} sizes="33vw" />}
                admin={item === stories[2] && <AdminButton position="top-right" label="Edit News" />}
              >
                {item.excerpt && <p>{item.excerpt}</p>}
              </Record>
            ))}
          </Records>

          <Note>People in a grid</Note>
          <Records view="grid" shape="portrait" label="People in a grid">
            {people.map((person) => (
              <Record
                key={person.id}
                title={person.name}
                href={`/members/${person.slug}`}
                meta={person.role}
                media={<Portrait src={person.imageUrl} />}
              />
            ))}
          </Records>

          <Note>People in rows</Note>
          <Records shape="portrait" label="People in rows">
            {people.slice(0, 3).map((person) => (
              <Record
                key={person.id}
                title={person.name}
                href={`/members/${person.slug}`}
                meta={person.role}
                media={<Portrait src={person.imageUrl} />}
                admin={person === people[2] && <AdminButton position="top-right" label="Edit" />}
                actions={
                  <IconLink
                    quiet
                    href={`mailto:${person.email}`}
                    label="Email"
                    about={`to ${person.name}`}
                  >
                    <Mail size={19} strokeWidth={1.75} aria-hidden />
                  </IconLink>
                }
              >
                {person.interests && <p>{person.interests.join(", ")}</p>}
              </Record>
            ))}
          </Records>

          <Note>People under the name of their group, and a group that is not on the page</Note>
          <div>
            <RecordGroup layout="beside" name="Undergraduates" count="4 members">
              <Records view="grid" shape="portrait" label="Undergraduates">
                {people.slice(0, 4).map((person) => (
                  <Record
                    key={person.id}
                    level={4}
                    title={person.name}
                    meta={person.role}
                    media={<Portrait src={person.imageUrl} />}
                    admin={<AdminButton position="top-right" label="Edit" />}
                  />
                ))}
              </Records>
            </RecordGroup>
            <RecordGroup layout="line" name="Alumni" count="13 members">
              <div>
                <Button>Show alumni</Button>
              </div>
            </RecordGroup>
          </div>

          <Note>Loading, in rows and in a grid</Note>
          <Records shape="figure">
            <RecordBones count={1} />
          </Records>
          <Records view="grid" shape="photo">
            <RecordBones count={3} />
          </Records>

          <Note>Nothing to show</Note>
          <EmptyState title="No resources found" action={<Button>Reset filters</Button>}>
            We couldn&apos;t find any resources matching your current filters.
          </EmptyState>

          <Note>Pages</Note>
          <PagesDemo />
        </div>
      </Section>

      <Section labelledBy="kit-prose" ground="deep" pad>
        <Ledger name={<Name id="kit-prose">Prose</Name>}>
          <Prose text={member.bio}>
            <h2>Research Interests</h2>
            <p>
              Lists, links and headings are plain elements. More about the mentoring style of Prof.
              Radaideh can be found{" "}
              <a href="https://ners.engin.umich.edu/majdi-radaideh-mentoring/">on this page</a>.
            </p>
            <ul>
              {member.interests?.map((interest) => (
                <li key={interest}>{interest}</li>
              ))}
            </ul>
            <PullQuote by="Prof. Radaideh">
              I am not perfect, nor will I ever be. I continue to learn each day as I work with
              students, striving to be the best version of myself.
            </PullQuote>
            <h3>Education</h3>
            <ol>
              {member.degrees?.map((degree) => (
                <li key={degree}>{degree}</li>
              ))}
            </ol>
          </Prose>
          <div className="kit-stack">
            <Testimonial
              name="Leo Tunkle"
              role="PhD Student in Nuclear Engineering and Radiological Sciences"
              portrait={<Image src="/people/tunkleo.jpg" alt="" fill sizes="72px" />}
            >
              We chose Majdi as an advisor because we trust his judgement and want to learn from
              him. He tries not to betray this trust. When he gives feedback, it is specific and
              always with our growth in mind.
            </Testimonial>
            <Testimonial
              name="Nataly Panczyk"
              role="PhD Student in Nuclear Engineering and Radiological Sciences"
              href="/members/npanczyk"
              portrait={<Image src="/people/npanczyk.JPG" alt="" fill sizes="72px" />}
            >
              I don&apos;t regularly think about how my personal identity will impact the success of my
              research, which is a testament to the inclusive environment of the AIMS Lab.
            </Testimonial>
          </div>
        </Ledger>
      </Section>

      <Section labelledBy="kit-tabs" pad>
        <Ledger name={<Name id="kit-tabs">Tabs</Name>}>
          <TabSet
            label="Core values"
            tabs={["Welcome", "Support", "Compete", "Respect", "Listen"].map((value) => ({
              id: value.toLowerCase(),
              label: value,
              content: (
                <Prose>
                  <p>The panel of {value}. Arrow keys, Home and End move between the tabs.</p>
                </Prose>
              ),
            }))}
          />
        </Ledger>
      </Section>

      <Section labelledBy="kit-wheel" ground="deep" pad>
        <Ledger name={<Name id="kit-wheel">Wheel</Name>}>
          <WheelDemo />
        </Ledger>
      </Section>

      <Section labelledBy="kit-parts" pad>
        <Ledger name={<Name id="kit-parts">Small parts</Name>}>
          <div className="kit-stack">
            <Facts>
              <Fact name="Department">{member.department}</Fact>
              <Fact name="Joined">{member.joinedDate}</Fact>
              <Fact name="Email">
                <a href={`mailto:${member.email}`}>{member.email}</a>
              </Fact>
            </Facts>
            <Tags label="Keywords" items={member.interests ?? []} />
            <More label="Abstract">
              Text that opens in place, without scripts, and that the browser can search.
            </More>
            <More wide label="3 more publications">
              With wide, for the rest of a list, which takes all of the width that is there instead
              of the measure of a text. This is how a profile shows the publications and stories
              after the first few.
            </More>
            <Folded about="of the biography" className="ui-body">
              <p>{member.bio}</p>
            </Folded>
            <DisclosureDemo />
            <div className="kit-bones">
              <div>
                <Bone />
              </div>
              <p>
                <Bone lines={4} />
              </p>
            </div>
          </div>
        </Ledger>
      </Section>

      <Section labelledBy="kit-fields" ground="deep" pad>
        <Ledger name={<Name id="kit-fields">Form fields</Name>}>
          <FieldsDemo />
          <Note>Laid out as an admin form: groups, pairs, and text that grows</Note>
          <div className="kit-stack kit-fields">
            <FieldStack>
              <FieldGroup title="Paper or project">
                <TextArea label="Title" grow rows={1} required defaultValue={datasets[0].title} />
                <FieldPair>
                  <TextField label="Journal" defaultValue="Energy and AI" />
                  <TextField label="Department" defaultValue="NERS" />
                </FieldPair>
                <FieldPair short>
                  <TextField label="Latitude" defaultValue="42.2808" />
                  <TextField label="Longitude" defaultValue="-83.743" />
                </FieldPair>
              </FieldGroup>
              <FieldGroup title="Pictures">
                <ImageField label="Cover Image" required value="/group_photo.jpg" />
                <ImageField label="Hero Image" value="" hint="Shown behind the name." />
                <ImageField label="Body Image 1" value="" busy />
                <ImageField
                  label="Body Image 2"
                  value=""
                  error="The image was not uploaded. Please try again."
                />
                <p>
                  <UploadButton>Add Body Image</UploadButton>
                </p>
              </FieldGroup>
            </FieldStack>
          </div>
        </Ledger>
      </Section>

      <Section labelledBy="kit-dialog" pad>
        <Ledger name={<Name id="kit-dialog">Dialog</Name>}>
          <DialogDemo />
        </Ledger>
      </Section>

      <Section labelledBy="kit-admin" ground="deep" pad>
        <Ledger name={<Name id="kit-admin">Admin controls</Name>}>
          <AdminDemo />
        </Ledger>
      </Section>
    </Page>
  );
}
