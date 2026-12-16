/**
 * Interactive lab specs — Biology, NEB Class 11.
 */

import { num } from "../math";
import type { PracticalLabSpec } from "../types";

export const BIOLOGY_CLASS11_LABS: PracticalLabSpec[] = [
  {
    mode: "observation",
    slug: "preparation-of-a-temporary-mount-of-onion-epidermis",
    title: "Onion epidermis — temporary mount record",
    goal: "Record what each magnification shows and the effect of the iodine stain.",
    instrument: "Onion bulb, slide, cover slip, iodine, light microscope",
    columns: [
      { key: "mag", label: "Magnification", placeholder: "10× / 40×" },
      { key: "structure", label: "Structure observed", placeholder: "rectangular cells in rows" },
      { key: "appearance", label: "Appearance after iodine", placeholder: "nucleus deep blue-black" },
      { key: "inference", label: "Inference", placeholder: "plant cell: wall + nucleus + vacuole" },
    ],
    sample: [
      { mag: "10×", structure: "", appearance: "", inference: "" },
      { mag: "40×", structure: "", appearance: "", inference: "" },
    ],
    expected: [
      { key: "10×", label: "a single layer of rectangular cells arranged in rows, with clear cell walls and a large central vacuole." },
      { key: "40×", label: "the nucleus is visible as a dark blue-black oval pushed to one side of the cell." },
      { key: "Iodine stain", label: "stains the nucleus and starch grains blue-black, making them stand out from the cytoplasm." },
    ],
    prompts: [
      "Peel taken from the inner, concave surface of the onion scale leaf.",
      "Air bubbles avoided under the cover slip.",
      "Labelled drawing made showing cell wall, cytoplasm, nucleus and vacuole.",
    ],
    tips: [
      "Peel a very thin layer: thick tissue shows several cell layers and no clear structure.",
      "Lower the cover slip at an angle so no bubble is trapped.",
    ],
  },

  {
    mode: "observation",
    slug: "observation-of-human-cheek-cells-animal-cell",
    title: "Human cheek cells — animal cell record",
    goal: "Record the structure of an animal cell and compare it with a plant cell.",
    instrument: "Toothpick, normal saline, methylene blue, microscope",
    columns: [
      { key: "mag", label: "Magnification", placeholder: "40×" },
      { key: "structure", label: "Structure observed", placeholder: "irregular rounded cells" },
      { key: "appearance", label: "Appearance after stain", placeholder: "blue nucleus, granular cytoplasm" },
      { key: "inference", label: "Inference", placeholder: "no cell wall, no chloroplast" },
    ],
    sample: [
      { mag: "10×", structure: "", appearance: "", inference: "" },
      { mag: "40×", structure: "", appearance: "", inference: "" },
    ],
    expected: [
      { key: "10×", label: "scattered, irregular rounded cells with no fixed shape; no cell wall is visible." },
      { key: "40×", label: "a distinct blue nucleus in the centre with granular cytoplasm around it." },
      { key: "Comparison", label: "no cell wall and no chloroplasts — these are the two clearest differences from the onion epidermal cell." },
    ],
    prompts: [
      "Sample smeared thinly so cells do not overlap.",
      "Normal saline (0.9 % NaCl) used to keep cells isotonic.",
      "Two differences from the plant cell listed as a comparison table.",
    ],
    tips: [
      "Do not let the slide dry out: the cells shrink and distort.",
      "Scrape gently — a hard scrape collects debris and no cells.",
    ],
  },

  {
    mode: "observation",
    slug: "temporary-mount-of-a-pond-water-sample-micro-organisms",
    title: "Pond water — micro-organisms record",
    goal: "Identify the micro-organisms present in a pond-water mount.",
    instrument: "Pond water, dropper, slide, cover slip, microscope",
    columns: [
      { key: "organism", label: "Organism seen", placeholder: "Paramecium" },
      { key: "shape", label: "Shape / size", placeholder: "slipper-shaped, ~0.2 mm" },
      { key: "movement", label: "Movement", placeholder: "gliding with cilia" },
      { key: "group", label: "Group", placeholder: "Protozoa" },
    ],
    sample: [
      { organism: "", shape: "", movement: "", group: "" },
      { organism: "", shape: "", movement: "", group: "" },
      { organism: "", shape: "", movement: "", group: "" },
    ],
    expected: [
      { key: "Paramecium", label: "slipper-shaped, ciliated, swims by beating the cilia — a ciliate protozoan." },
      { key: "Euglena", label: "spindle-shaped with a flagellum and green chloroplasts — a flagellate protozoan." },
      { key: "Algae / diatoms", label: "green or golden non-motile cells, often colonial — producers of the pond ecosystem." },
    ],
    prompts: [
      "At least three different organisms recorded.",
      "Each organism named or described by shape and method of movement.",
      "Organisms grouped as producers, consumers or decomposers.",
    ],
    tips: [
      "Keep the mount thin: a thick drop traps the organisms under the cover slip.",
      "Reduce the light intensity — ciliates and flagellates are easier to see in dim light.",
    ],
  },

  {
    mode: "observation",
    slug: "taxonomic-identification-of-the-families-brassicaceae-fabaceae-solanaceae-and-liliaceae",
    title: "Floral families — identification record",
    goal: "Record the floral formula and the key characters that place a flower in its family.",
    instrument: "Fresh flowers, forceps, hand lens, razor, needle",
    columns: [
      { key: "family", label: "Family", placeholder: "Fabaceae" },
      { key: "formula", label: "Floral formula", placeholder: "⊕ % ⚥ K(5) C1+2+(2) A(9)+1 G1" },
      { key: "character", label: "Key character seen", placeholder: "vexillary / papilionaceous corolla" },
      { key: "example", label: "Plant examined", placeholder: "pea / gram" },
    ],
    sample: [
      { family: "Brassicaceae", formula: "", character: "", example: "" },
      { family: "Fabaceae", formula: "", character: "", example: "" },
      { family: "Solanaceae", formula: "", character: "", example: "" },
      { family: "Liliaceae", formula: "", character: "", example: "" },
    ],
    expected: [
      { key: "Brassicaceae", label: "tetradynamous stamens (4 long + 2 short) and a siliqua fruit; ⊕ ⚥ K2+2 C4 A2+4 G(2)." },
      { key: "Fabaceae", label: "papilionaceous (butterfly-shaped) corolla with diadelphous stamens (9)+1; the fruit is a legume." },
      { key: "Solanaceae", label: "persistent calyx, valvate corolla, epipetalous stamens and a bicarpellary syncarpous ovary; berry fruit." },
      { key: "Liliaceae", label: "trimerous, pentacyclic flower with six tepals and a superior trilocular ovary; fruit a capsule." },
    ],
    prompts: [
      "T.S. of the ovary taken to count locules and record placentation.",
      "Floral formula with symbol, symmetry, bracts and sex distribution written for each family.",
      "One distinguishing character written that separates each family from the others.",
    ],
    tips: [
      "Always dissect a fresh flower: pressed flowers hide the ovary and the stamen attachment.",
      "Placentation is the fastest discriminator between the four families in this practical.",
    ],
  },

  {
    mode: "numeric",
    slug: "study-of-a-simple-ecosystem-pond-aquatic-system",
    title: "Quadrat study — population density",
    goal: "Count organisms in quadrats of known area and compute the population density.",
    instrument: "Quadrat frame, metre tape, field note-book, hand lens",
    columns: [
      { key: "quadrat", label: "Quadrat", placeholder: "Q1", wide: true },
      { key: "area", label: "Area sampled", unit: "m²", placeholder: "1.0" },
      { key: "count", label: "Individuals counted", placeholder: "14" },
    ],
    derived: [
      {
        key: "density",
        label: "Density",
        unit: "per m²",
        decimals: 2,
        compute: (row) => {
          const area = num(row.area);
          const count = num(row.count);
          if (area === null || count === null || area === 0) return null;
          return count / area;
        },
      },
    ],
    formula: "Population density = number of individuals ÷ area sampled (per m²);   estimate for the habitat = mean density × total area",
    sample: [
      { quadrat: "Q1 (shallow edge)", area: "1.0", count: "14" },
      { quadrat: "Q2 (shallow edge)", area: "1.0", count: "11" },
      { quadrat: "Q3 (open water)", area: "1.0", count: "5" },
      { quadrat: "Q4 (open water)", area: "1.0", count: "4" },
    ],
    result: ({ means }) => ({
      label: "Mean population density",
      value: means.density ?? null,
      unit: "individuals / m²",
      decimals: 2,
      note: "Multiply by the habitat area to estimate the total population.",
    }),
    tips: [
      "Throw the quadrat randomly — choosing 'good' spots biases the density upwards.",
      "Take at least five quadrats so the mean is meaningful.",
    ],
  },
];
