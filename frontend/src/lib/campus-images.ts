/**
 * Real campus photographs, used as the site's default imagery.
 *
 * Optimised WebP copies of the originals in `src/assets/new/`. Admin-managed
 * images (hero slides, gallery, welcome image) still take priority wherever a
 * page reads them from the API; these only fill in when nothing is uploaded.
 */
import entranceGateStudents from "@/assets/campus/entrance-gate-students.webp";
import entranceGate from "@/assets/campus/entrance-gate.webp";
import scienceBlockStudents from "@/assets/campus/science-block-students.webp";
import scienceBlock from "@/assets/campus/science-block.webp";
import mathsBlock from "@/assets/campus/maths-block.webp";
import tamilResearchBlock from "@/assets/campus/tamil-research-block.webp";
import classroomBlockStudents from "@/assets/campus/classroom-block-students.webp";
import classroomBlock from "@/assets/campus/classroom-block.webp";
import newAcademicBlock from "@/assets/campus/new-academic-block.webp";
import departmentBlock from "@/assets/campus/department-block.webp";
import libraryReadingHall from "@/assets/campus/library-reading-hall.webp";
import libraryReadingHall2 from "@/assets/campus/library-reading-hall-2.webp";
import nccCadets from "@/assets/campus/ncc-cadets.webp";
import nccNssOffice from "@/assets/campus/ncc-nss-office.webp";
import canteen from "@/assets/campus/canteen.webp";
import playground from "@/assets/campus/playground.webp";

export type CampusPhoto = { src: string; alt: string; caption: string };

export const CAMPUS = {
  entranceGateStudents: { src: entranceGateStudents, alt: "Students walking through the main entrance arch of Govt. Thirumagal Mills College", caption: "Main entrance" },
  entranceGate: { src: entranceGate, alt: "Main entrance arch of Govt. Thirumagal Mills College, Gudiyattam", caption: "College entrance, Gudiyattam" },
  scienceBlockStudents: { src: scienceBlockStudents, alt: "Students outside the Science Block", caption: "Science Block" },
  scienceBlock: { src: scienceBlock, alt: "The Science Block and tree-lined campus road", caption: "Science Block" },
  mathsBlock: { src: mathsBlock, alt: "Students on the lawn in front of the Mathematics Block", caption: "Mathematics Block" },
  tamilResearchBlock: { src: tamilResearchBlock, alt: "Tamil PG & Research Department building with its front lawn", caption: "Tamil PG & Research Department" },
  classroomBlockStudents: { src: classroomBlockStudents, alt: "Students outside the 12-classroom academic block", caption: "12-Classroom Block" },
  classroomBlock: { src: classroomBlock, alt: "The three-storey 12-classroom academic block", caption: "12-Classroom Block" },
  newAcademicBlock: { src: newAcademicBlock, alt: "New academic block housing the BCA and MCA programmes", caption: "New Academic Block" },
  departmentBlock: { src: departmentBlock, alt: "Students outside a department block on campus", caption: "Department Block" },
  libraryReadingHall: { src: libraryReadingHall, alt: "Students reading in the college library reading hall", caption: "Library reading hall" },
  libraryReadingHall2: { src: libraryReadingHall2, alt: "Students studying at the long tables of the library reading hall", caption: "Library reading hall" },
  nccCadets: { src: nccCadets, alt: "NCC cadets in uniform outside the National Cadet Corps office", caption: "National Cadet Corps" },
  nccNssOffice: { src: nccNssOffice, alt: "The NCC and NSS office building on campus", caption: "NCC & NSS office" },
  canteen: { src: canteen, alt: "Students eating at the college canteen", caption: "College canteen" },
  playground: { src: playground, alt: "Students jogging on the college playground", caption: "Playground & athletics" },
} satisfies Record<string, CampusPhoto>;

/** Default gallery, in display order. */
export const CAMPUS_GALLERY: CampusPhoto[] = [
  CAMPUS.entranceGate,
  CAMPUS.scienceBlockStudents,
  CAMPUS.mathsBlock,
  CAMPUS.tamilResearchBlock,
  CAMPUS.libraryReadingHall2,
  CAMPUS.classroomBlockStudents,
  CAMPUS.newAcademicBlock,
  CAMPUS.departmentBlock,
  CAMPUS.nccCadets,
  CAMPUS.playground,
  CAMPUS.canteen,
  CAMPUS.scienceBlock,
];
