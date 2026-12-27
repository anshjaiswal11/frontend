// One quick check per lesson in catalogue order. Shuffle the choices at presentation.
type Check = [question: string, right: string, wrong1: string, wrong2: string];

export const checks: Record<string, Check[]> = {
  CSE408: [
    ["How long is a longest common subsequence of ABC and BAC?", "2", "1", "3"],
    ["A bag holds 4 kg. Items weigh 1, 3 and 4 kg with values 3, 7 and 9. What is the best 0/1 value?", "10", "9", "19"],
    ["Kruskal considers the cheapest remaining edge. When should it skip it?", "Its endpoints are already connected", "One endpoint is new", "It is heavier than the previous edge"],
  ],
  CSE202: [
    ["What determines initialisation order for data members in C++?", "Declaration order", "Initialiser list order", "Alphabetical order"],
    ["What enables runtime dispatch through a base pointer?", "A virtual member function", "A static field", "A default argument"],
    ["What can operator overloading change?", "Behaviour for a user-defined type", "Operator precedence", "Number of operands"],
  ],
  CSE306: [
    ["What is the raw bit rate for 4,000 samples per second at 8 bits each?", "32 kb/s", "4 kb/s", "64 kb/s"],
    ["What is the purpose of bit stuffing?", "Prevent data from mimicking a frame delimiter", "Increase the sample rate", "Assign a network prefix"],
    ["How many total addresses are in an IPv4 /28 network?", "16", "14", "28"],
  ],
  CSE325: [
    ["Two updates overwrite one another after reading the same old value. What happened?", "A race condition", "A page fault", "A context switch alone"],
    ["A semaphore starts at 4. Three permits are acquired and one released. How many remain?", "2", "1", "4"],
    ["Which deadlock condition can a consistent lock order prevent?", "Circular wait", "Mutual exclusion", "Exclusive ownership of a resource"],
  ],
  CSE403: [
    ["Which property limits who can read a record?", "Confidentiality", "Availability", "Integrity"],
    ["A file changes unexpectedly in transit. What should be checked?", "Integrity", "Storage capacity", "Availability"],
    ["Which key verifies a registrar’s digital signature?", "The registrar’s trusted public key", "The student’s private key", "The registrar’s private key"],
  ],
  CSE471: [
    ["What is the output size of 2 × 2 pooling with stride 2 on an 8 × 8 map without padding?", "4 × 4", "6 × 6", "8 × 8"],
    ["Two boxes have area 30 each and intersection 10. What is their IoU?", "0.2", "0.33", "0.5"],
    ["What gives two adjacent dogs separate pixel masks?", "Instance segmentation", "Semantic segmentation alone", "Image classification"],
  ],
  CSE472: [
    ["Which objective predicts surrounding words from a centre word?", "Skip-gram", "CBOW", "Max pooling"],
    ["Why use a bidirectional RNN for sequence labelling?", "It uses earlier and later context", "It needs no input sequence", "It sees only the prefix"],
    ["What changes the source alignment during decoding?", "The evolving decoder state", "The vocabulary size alone", "The fixed input length"],
  ],
  CSE473: [
    ["Attention weights are 0.25 and 0.75 for scalar values 4 and 8. What is the weighted sum?", "7", "6", "5"],
    ["What does causal pretraining predict from a prefix?", "The next token", "Only masked middle tokens", "The embedding dimension"],
    ["What helps preserve an exception just after a chunk boundary?", "Retrieve the neighbouring passage", "Discard page references", "Remove all overlaps"],
  ],
  MTH165: [
    ["What is the derivative of x ln x for x > 0?", "ln x + 1", "1/x", "x ln x"],
    ["What is the area of 0 ≤ y ≤ x ≤ 2?", "2", "4", "1"],
    ["An upper triangular matrix has diagonal 2, 4, 7. What are its eigenvalues?", "2, 4, 7", "0, 0, 13", "1, 2, 3"],
  ],
  MTH166: [
    ["Which equality is needed for M dx + N dy to be exact?", "∂M/∂y = ∂N/∂x", "∂M/∂x = ∂N/∂y", "M = N"],
    ["Which trial solution fits a homogeneous Cauchy–Euler equation on x > 0?", "xʳ", "A constant for every equation", "eʳˣ for every equation"],
    ["In variation of parameters, what replaces the constants in a homogeneous solution?", "Functions of the independent variable", "Fixed eigenvalues", "The two boundary values"],
  ],
  MTH401: [
    ["A connected planar drawing has 5 vertices and 7 edges. How many faces, including the exterior?", "4", "2", "12"],
    ["Which relations appear as edges in a Hasse diagram?", "Cover relations", "All transitive relations", "Reflexive loops"],
    ["How many edges are in a spanning tree of 12 vertices?", "11", "12", "13"],
  ],
  INT253: [
    ["Which Django form hook checks a relationship between two fields?", "clean()", "as_p()", "get_context_data()"],
    ["With database-backed sessions, what does the session cookie usually contain?", "A session key", "Every database row", "A plaintext password"],
    ["Which template tag declares a parent template?", "extends", "include", "load"],
  ],
  INT251: [
    ["Which category can propagate independently of a host file?", "Worm", "Host-dependent virus", "A document template"],
    ["What should a defender do with one unexpected file alert?", "Check independent supporting evidence", "Assume infection is certain", "Ignore all future alerts"],
    ["How should a student handle an unexpected executable sent as notes?", "Leave it unopened and report it", "Run it on a shared PC", "Forward it to classmates"],
  ],
  INT335: [
    ["Which question best elicits a real experience?", "What happened the last time you booked a seat?", "Would you love this design?", "Is our design perfect?"],
    ["What is a useful first test of a navigation flow?", "A paper prototype", "A full production launch", "A polished logo"],
    ["How should a facilitator begin a usability test?", "Give a realistic goal without coaching", "Name each button to press", "Demonstrate the solution first"],
  ],
  INT411: [
    ["Earned value is ₹80,000 and actual cost ₹95,000. What is cost variance?", "−₹15,000", "₹15,000", "₹1,75,000"],
    ["Two parallel paths take 6 and 9 days. Both must finish. What is the earliest finish?", "9 days", "6 days", "15 days"],
    ["Three inputs weigh 4 each and two outputs weigh 5 each. What is the function-point total?", "22", "20", "9"],
  ],
  CHE110: [
    ["With 10% transfer at each of two steps, how much of 5,000 J arrives?", "50 J", "500 J", "5 J"],
    ["Does equal AQI guarantee identical concentrations for every pollutant?", "No, different mixtures can give the same index", "Yes, for every pollutant", "Only if the cities have equal populations"],
    ["Different varieties within one crop species illustrate which diversity?", "Genetic", "Ecosystem", "Species richness"],
  ],
  PEA306: [
    ["Two people each take 8 hours alone. At constant rates, how long together?", "4 hours", "8 hours", "16 hours"],
    ["A 100 m train crosses a 200 m platform at 15 m/s. How long does it take?", "20 seconds", "10 seconds", "30 seconds"],
    ["All A are B and all B are C. What must follow?", "All A are C", "All C are A", "No A are C"],
  ],
  PEA308: [
    ["A tank fills in 3 hours and drains in 6. How long with both open, starting empty?", "6 hours", "2 hours", "9 hours"],
    ["Tripling a cube’s side multiplies its volume by what factor?", "27", "9", "3"],
    ["A runner is 4th from the front and 9th from the back. How many runners are there?", "12", "13", "14"],
  ],
  MEC136: [
    ["At 1:20 scale, how long is a 2 m object on paper?", "100 mm", "10 mm", "400 mm"],
    ["Which principal view shows width and depth?", "Top", "Front", "Side"],
    ["Which AutoCAD aid locates the exact middle of a line?", "Midpoint object snap", "Ortho alone", "Zoom extents"],
  ],
};
