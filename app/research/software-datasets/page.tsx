import { FaGithub } from "react-icons/fa6";
import MechanismCanvas from "@/components/home/MechanismCanvas";
import Catalog from "@/components/research/software/Catalog";
import PageHead from "@/components/ui/PageHead";
import { ButtonLink, Page, Section } from "@/components/ui/primitives";
import "@/components/research/software/software.css";

export default function SoftwareAndDatasetsPage() {
  return (
    <Page>
      <PageHead
        title="Software & Datasets"
        intro="We believe in open science and strive to make all our codes, data, and journal publications freely available whenever there are no sponsor or export control restrictions, and when our funding permits covering open - access fees. Since the group's inception in January 2023, we have successfully made all our journal papers published after this date openly accessible."
        actions={
          <ButtonLink primary href="https://github.com/aims-umich">
            <FaGithub size={18} aria-hidden />
            Visit Our GitHub
          </ButtonLink>
        }
        visual={
          <figure className="software-bench">
            <MechanismCanvas
              scene="software"
              label="Illustration: a board of models scored on benchmark datasets, sorted from best to worst"
            />
            <figcaption className="ui-caption">
              <span>Models are scored on benchmark datasets, then ranked</span>
              <span>Illustrative</span>
            </figcaption>
          </figure>
        }
      />
      <Section labelledBy="page-title">
        <Catalog />
      </Section>
    </Page>
  );
}
