import { DocPage } from "../components/DocPage";
import { DOCS } from "../constants/docs";

export default function Home() {
  return <DocPage doc={DOCS[0]} />;
}
