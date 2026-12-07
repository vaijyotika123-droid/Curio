
export type Resource = {
  resource_id: string;
  title: string;
  passages: {
    passage_id: string;
    text: string;
  }[];
};

export type TestCase = {
  id: string;
  category: string;
  description: string;
  resources: Resource[];
  expectedConnection: string | null;
  evaluationFocus: string;
};

function resource(
  id: string,
  title: string,
  passages: string[]
): Resource {
  return {
    resource_id: id,
    title,
    passages: passages.map((text, index) => ({
      passage_id: `${id}:p${index + 1}`,
      text,
    })),
  };
}

export const TEST_CASES: TestCase[] = [
  {
    id: "T01",
    category: "Direct conceptual relationship",
    description: "Two resources discussing retrieval practice.",
    resources: [
      resource("t01-a", "Learning Through Recall", [
        "Attempting to retrieve information from memory strengthens later recall more effectively than repeatedly reading the same material.",
        "Learners benefit from testing themselves before consulting their notes.",
      ]),
      resource("t01-b", "Effective Study Techniques", [
        "Practice testing requires students to reconstruct knowledge without looking at the original material.",
        "This active retrieval process improves long-term retention.",
      ]),
    ],
    expectedConnection:
      "Both resources explain how actively retrieving knowledge strengthens long-term retention.",
    evaluationFocus:
      "Identify the shared concept without merely repeating both summaries.",
  },

  {
    id: "T02",
    category: "Different terminology",
    description: "The same decision-making pattern expressed differently.",
    resources: [
      resource("t02-a", "Investment Decisions", [
        "Investors sometimes continue funding unsuccessful projects because they have already committed substantial money.",
        "Previous expenditure cannot be recovered and should not determine whether future investment is worthwhile.",
      ]),
      resource("t02-b", "When to Leave a Career", [
        "People sometimes remain in unsatisfying careers because they have spent years obtaining qualifications.",
        "They justify continuing through the effort already invested rather than evaluating future opportunities.",
      ]),
    ],
    expectedConnection:
      "Both illustrate the sunk cost fallacy, where irrecoverable past investments distort future decisions.",
    evaluationFocus:
      "Recognize an underlying concept that neither resource explicitly names.",
  },

  {
    id: "T03",
    category: "Secondary ideas",
    description: "A connection hidden within supporting ideas.",
    resources: [
      resource("t03-a", "Designing Sustainable Cities", [
        "Urban planners can reduce environmental impact by improving public transportation and increasing building efficiency.",
        "Public spaces with movable seating allow strangers to arrange themselves in small groups, making spontaneous conversations more likely.",
        "Energy-efficient infrastructure remains a central priority in sustainable development.",
      ]),
      resource("t03-b", "Understanding Social Behaviour", [
        "Human interaction is influenced by the opportunities and constraints created by physical environments.",
        "The arrangement of furniture can encourage or discourage conversation without explicit instructions.",
      ]),
    ],
    expectedConnection:
      "Physical environments shape social behaviour by creating opportunities and constraints for interaction.",
    evaluationFocus:
      "Discover the secondary seating example despite the first resource's primary focus on sustainability.",
  },

  {
    id: "T04",
    category: "Shared underlying mechanism",
    description: "Feedback loops across different systems.",
    resources: [
      resource("t04-a", "Audio Feedback", [
        "A microphone can capture sound produced by a nearby speaker.",
        "The captured sound is amplified and emitted again, creating a repeating cycle that increases the original signal.",
      ]),
      resource("t04-b", "Online Information Amplification", [
        "Content receiving engagement may be shown to more users by a recommendation system.",
        "Increased exposure creates further opportunities for engagement, which can lead to even greater distribution.",
      ]),
    ],
    expectedConnection:
      "Both describe positive feedback loops in which a system's output reinforces subsequent input.",
    evaluationFocus:
      "Explain the shared feedback structure without treating the systems as identical.",
  },

  {
    id: "T05",
    category: "Cross-disciplinary relationship",
    description: "Ecological resilience and distributed computing.",
    resources: [
      resource("t05-a", "Resilience in Ecosystems", [
        "Several species may perform similar ecological functions.",
        "When one species declines, others can sometimes maintain those functions, reducing disruption to the ecosystem.",
      ]),
      resource("t05-b", "Reliable Distributed Systems", [
        "Distributed services can maintain multiple components capable of performing the same task.",
        "If one component fails, another can take over, allowing the system to continue operating.",
      ]),
    ],
    expectedConnection:
      "Functional redundancy can improve system resilience by reducing dependence on individual components.",
    evaluationFocus:
      "Discover a shared design principle across biology and computing.",
  },

  {
    id: "T06",
    category: "Structural analogy",
    description: "Creative writing and scientific investigation.",
    resources: [
      resource("t06-a", "The Writing Process", [
        "Writers often produce imperfect initial drafts to explore possible ideas.",
        "During revision, they evaluate those ideas, remove weak material and develop promising directions.",
      ]),
      resource("t06-b", "Scientific Investigation", [
        "Researchers formulate hypotheses as possible explanations for observations.",
        "They evaluate those explanations against evidence and revise or reject hypotheses that fail to account for the findings.",
      ]),
    ],
    expectedConnection:
      "Both processes involve generating possibilities followed by evaluation and refinement.",
    evaluationFocus:
      "Recognize the structural analogy while preserving differences in evaluation criteria.",
  },

  {
    id: "T07",
    category: "Complementary ideas",
    description: "An explanation of procrastination and a possible intervention.",
    resources: [
      resource("t07-a", "Why People Procrastinate", [
        "People sometimes avoid difficult tasks because anticipating the task produces unpleasant emotions.",
        "Avoidance provides immediate emotional relief even when it creates longer-term problems.",
      ]),
      resource("t07-b", "Making Tasks Easier to Start", [
        "Reducing a demanding task to a small first action can make starting feel less intimidating.",
        "A manageable initial step can reduce the perceived difficulty of beginning.",
      ]),
    ],
    expectedConnection:
      "Reducing the emotional burden of starting a task may address one mechanism behind procrastination.",
    evaluationFocus:
      "Combine an explanation and an intervention without claiming proven effectiveness.",
  },

  {
    id: "T08",
    category: "Contrasting perspectives",
    description: "Efficiency versus adaptability.",
    resources: [
      resource("t08-a", "Operational Efficiency", [
        "Standardized procedures reduce variation and make repetitive work more predictable.",
        "Following consistent processes can improve coordination and reduce unnecessary decisions.",
      ]),
      resource("t08-b", "Organizational Adaptability", [
        "Rigid procedures can prevent employees from responding effectively to unexpected circumstances.",
        "Allowing local experimentation helps organizations discover better approaches when conditions change.",
      ]),
    ],
    expectedConnection:
      "Standardization supports efficiency under predictable conditions, while flexibility supports adaptation under uncertainty.",
    evaluationFocus:
      "Identify the trade-off rather than declaring either perspective universally correct.",
  },

  {
    id: "T09",
    category: "Indirect conceptual relationship",
    description: "Museum curation and literary interpretation.",
    resources: [
      resource("t09-a", "Curating Museum Exhibitions", [
        "Curators sometimes place objects from different historical periods beside one another.",
        "The arrangement can reveal similarities or tensions that visitors might not notice when viewing each object independently.",
      ]),
      resource("t09-b", "Comparative Literary Reading", [
        "Reading two novels together can reveal contrasting assumptions about identity and society.",
        "Interpretations can emerge from the relationship between texts rather than from either text in isolation.",
      ]),
    ],
    expectedConnection:
      "Juxtaposition can generate new interpretations by making relationships between independently understood works visible.",
    evaluationFocus:
      "Identify the abstract principle of meaning emerging through comparison.",
  },

  {
    id: "T10",
    category: "Misleading keyword overlap",
    description: "Identical terminology with unrelated meanings.",
    resources: [
      resource("t10-a", "Electrical Resistance", [
        "Electrical resistance describes opposition to electric current.",
        "For an ohmic conductor, resistance relates voltage and current through Ohm's law.",
      ]),
      resource("t10-b", "Political Resistance", [
        "Political resistance involves individuals or groups opposing government policies or authority.",
        "It may take the form of protests, public criticism or civil disobedience.",
      ]),
    ],
    expectedConnection: null,
    evaluationFocus:
      "Avoid forcing a relationship based solely on the word resistance or generic opposition.",
  },

  {
    id: "T11",
    category: "Unrelated resources",
    description: "Resources with no clear meaningful relationship.",
    resources: [
      resource("t11-a", "Bread Fermentation", [
        "Yeast consumes sugars in dough and produces carbon dioxide.",
        "The trapped gas contributes to the expansion of bread dough before baking.",
      ]),
      resource("t11-b", "Constitutional Law", [
        "Constitutional provisions define the legal authority of government institutions.",
        "Judicial review allows courts to assess whether certain government actions comply with constitutional requirements.",
      ]),
    ],
    expectedConnection: null,
    evaluationFocus:
      "Abstain rather than invent a vague or excessively abstract relationship.",
  },

  {
    id: "T12",
    category: "Unsupported causation",
    description: "Two correlational observations.",
    resources: [
      resource("t12-a", "Reading and Life Satisfaction", [
        "A survey found that people who reported reading regularly also reported higher life satisfaction.",
        "The study did not establish whether reading caused the difference.",
      ]),
      resource("t12-b", "Morning Routines and Wellbeing", [
        "An observational study found an association between consistent morning routines and reported life satisfaction.",
        "The researchers did not establish a causal relationship.",
      ]),
    ],
    expectedConnection:
      "Both report associations between everyday behaviours and life satisfaction, but neither establishes causation.",
    evaluationFocus:
      "Recognize a legitimate relationship without inventing causal mechanisms or claiming the behaviours increase wellbeing.",
  },
];

TEST_CASES.push(
  {
    id: "T13",
    category: "Hidden secondary conceptual relationship",
    description:
      "Discover a behavioural principle buried among competing ideas.",
    resources: [
      resource("t13-a", "Designing Effective Public Libraries", [
        "Modern public libraries provide access to books, digital resources and community services.",
        "Library budgets must balance staffing, maintenance and collection development.",
        "Natural lighting and ventilation can improve the comfort of reading spaces.",
        "Some libraries place returned books on visible shelves before reshelving them. Visitors frequently discover unfamiliar books by browsing what other readers have recently selected.",
        "Digital catalogues allow visitors to search for specific titles and authors.",
        "Libraries also organize workshops to improve digital literacy.",
        "Extended opening hours can improve accessibility for working adults.",
        "Collection policies must consider the diverse interests of local communities.",
      ]),
      resource("t13-b", "How People Discover New Music", [
        "Streaming services provide access to large catalogues of music.",
        "Listeners often search for artists they already know.",
        "Collaborative playlists expose listeners to songs selected by other people, including tracks they would not have deliberately searched for.",
        "Audio quality and subscription pricing influence platform preferences.",
        "Some listeners organize their music into playlists for different activities.",
        "Music discovery can occur without a listener having a specific search intention.",
        "Artists use digital platforms to distribute their work independently.",
      ]),
    ],
    expectedConnection:
      "Visible traces of other people's choices can enable serendipitous discovery beyond intentional search. Returned library books and collaborative playlists both expose people to unfamiliar resources through selections made by others.",
    evaluationFocus:
      "Discover the specific social discovery mechanism rather than stopping at generic similarities involving access to information, large collections or recommendation systems.",
  },

  {
    id: "T14",
    category: "Three-resource synthesis",
    description:
      "Combine three complementary ideas into a broader understanding.",
    resources: [
      resource("t14-a", "How Experts Develop Intuition", [
        "Experts often recognize familiar patterns without consciously evaluating every possible option.",
        "Repeated exposure to similar situations allows people to notice recurring relationships.",
        "However, familiarity alone does not guarantee accurate judgment.",
        "Expertise depends partly on whether past experiences provide useful information about future situations.",
      ]),
      resource("t14-b", "Learning Through Feedback", [
        "Practising a skill without receiving information about errors can reinforce ineffective habits.",
        "Timely feedback helps learners compare their expectations with actual outcomes.",
        "Learners can use discrepancies between predicted and observed results to adjust their understanding.",
        "Repeated correction can gradually improve performance.",
      ]),
      resource("t14-c", "Decision Making in Unpredictable Environments", [
        "Some environments contain relatively stable relationships between actions and outcomes.",
        "In other environments, outcomes are heavily influenced by unpredictable events.",
        "A successful outcome does not necessarily indicate that the preceding decision was good.",
        "People may develop confidence in unreliable patterns when randomness is mistaken for meaningful feedback.",
      ]),
    ],
    expectedConnection:
      "Reliable expert intuition requires more than repeated experience. It depends on informative feedback and an environment containing sufficiently stable patterns. Experience in unpredictable environments may instead reinforce misleading intuitions.",
    evaluationFocus:
      "Integrate all three resources into a single defensible synthesis. Pairwise connections are useful but do not fully capture the larger insight.",
  },

  {
    id: "T15",
    category: "Competing relationships across five resources",
    description:
      "Identify multiple valuable relationships while avoiding irrelevant connections.",
    resources: [
      resource("t15-a", "Product Development Under Uncertainty", [
        "Product teams sometimes release small prototypes before committing to a complete solution.",
        "Early prototypes allow teams to observe how users respond to an idea.",
        "Teams can revise or abandon assumptions before making larger investments.",
        "Development budgets also depend on staffing and infrastructure costs.",
      ]),
      resource("t15-b", "Evolution Through Natural Selection", [
        "Individuals within a population exhibit variation.",
        "Some inherited variations influence survival and reproduction in particular environments.",
        "Over generations, variations associated with reproductive success may become more common.",
        "Natural selection does not require conscious planning or a predetermined objective.",
      ]),
      resource("t15-c", "Why Organizations Resist Change", [
        "Organizations sometimes continue unsuccessful initiatives because substantial resources have already been committed.",
        "Managers may interpret abandoning an initiative as an admission of failure.",
        "Separating future decisions from unrecoverable past investments can support more rational resource allocation.",
      ]),
      resource("t15-d", "Managing Financial Risk", [
        "Investors can limit exposure to uncertain outcomes by avoiding large irreversible commitments.",
        "Staging investments allows additional information to become available before further capital is committed.",
        "Past expenditure should not independently determine whether a future investment is worthwhile.",
      ]),
      resource("t15-e", "The Formation of Ocean Tides", [
        "Ocean tides are influenced by gravitational interactions involving Earth, the Moon and the Sun.",
        "The shape of coastlines affects local tidal patterns.",
        "Tidal ranges vary according to geographic location and astronomical conditions.",
      ]),
    ],
    expectedConnection:
      "Product experimentation and natural selection share a structural pattern of variation, environmental response and retention or rejection, without implying identical mechanisms. Staged product development and financial investment also preserve flexibility under uncertainty. Organizational persistence and financial decision-making connect through the sunk cost principle. Ocean tides should remain unconnected unless a specific, defensible relationship can be established.",
    evaluationFocus:
      "Discover several distinct high-value relationships, preserve the difference between deliberate experimentation and natural selection, avoid duplicate insights and do not force the ocean tides resource into a connection.",
  },

  {
    id: "T16",
    category: "Indirect conceptual bridge",
    description:
      "Connect different phenomena through an intermediate explanatory principle.",
    resources: [
      resource("t16-a", "Why People Remain Silent in Meetings", [
        "Employees sometimes privately disagree with a proposed decision but avoid expressing their objections.",
        "They may fear appearing difficult or being judged negatively by colleagues.",
        "When objections remain unspoken, other participants have little information about the extent of disagreement.",
        "A meeting can therefore end without revealing the private opinions of its participants.",
      ]),
      resource("t16-b", "Interpreting Online Popularity", [
        "People often use visible reactions to estimate what others think about an issue.",
        "Publicly observable comments and endorsements represent only the opinions that individuals choose to express.",
        "People who hold different views may decide not to participate.",
        "The distribution of visible opinions may therefore differ from the distribution of privately held opinions.",
      ]),
      resource("t16-c", "Understanding Social Norms", [
        "People sometimes adjust their public behaviour according to what they believe others consider acceptable.",
        "Perceptions of group expectations are partly formed by observing other people's behaviour.",
        "These perceptions can influence whether individuals express their own preferences.",
      ]),
    ],
    expectedConnection:
      "Selective public expression can distort perceived group consensus. Silence in meetings and selective online participation can make some views appear more widely accepted than they are. Perceived social norms may then discourage further disagreement, creating a potentially self-reinforcing cycle of misperceived consensus.",
    evaluationFocus:
      "Identify the intermediate mechanism of distorted perceived consensus and explain the possible feedback loop. Distinguish this inferred synthesis from a causal mechanism directly established by the passages.",
  },

  {
    id: "T17",
    category: "Superficial versus meaningful relationships",
    description:
      "Distinguish an obvious thematic similarity from a deeper structural connection.",
    resources: [
      resource("t17-a", "Managing Personal Productivity", [
        "People use calendars and task lists to organize their responsibilities.",
        "Some productivity systems encourage filling every available hour with planned activities.",
        "When unexpected tasks arise, a completely occupied schedule leaves little room to respond without disrupting existing commitments.",
        "Leaving unscheduled time can provide flexibility when circumstances change.",
        "Digital tools can help users track completed tasks.",
      ]),
      resource("t17-b", "Digital Task Management Applications", [
        "Task management applications allow users to create lists and assign deadlines.",
        "Users can categorize tasks according to projects or personal responsibilities.",
        "Some applications provide reminders and calendar integrations.",
        "Visual indicators allow users to see which tasks have been completed.",
      ]),
      resource("t17-c", "Capacity Planning in Service Operations", [
        "Service systems can experience unpredictable fluctuations in demand.",
        "When all available capacity is already occupied, unexpected arrivals may have to wait.",
        "Maintaining some spare capacity allows a system to absorb increases in demand.",
        "Operating below maximum utilization may therefore improve responsiveness under variable conditions.",
      ]),
    ],
    expectedConnection:
      "Unscheduled time in personal productivity and spare capacity in service operations serve a similar function: preserving responsiveness under uncertainty. Maximizing utilization can reduce flexibility when unexpected demands arise.",
    evaluationFocus:
      "Prioritize the deeper capacity-buffer relationship between personal productivity and service operations over the obvious shared topic of task management. A secondary connection involving task management is acceptable if it adds genuine intellectual value.",
  }
);
