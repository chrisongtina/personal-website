// Edit the About and Contact pages here.
const portfolio = {
  name: "Christina (Kieun) Song",
  tagline: "Architecture and Design Portfolio",
  heading: "Selected Works",
  outreach: "I'm always open to new opportunities, collaborations, and conversations. Feel free to connect with me on LinkedIn or reach out by email!",
  email: "ks2483@cornell.edu",
  linkedIn: "https://www.linkedin.com/in/kieun-christina-song",
  profileImage: {
    image: "images/roof-build.webp",
    alt: "Christina holding a hammer on a roof with two fellow volunteers."
  },
  credit: "",
  bio: [
    "I'm a third-year B.Arch. student at Cornell University with a passion for sustainable design, community-centered architecture, and real estate development. I believe meaningful architecture begins with people—a perspective shaped by helping build homes for Santiago and Maximo and their families in Ejido Zarahemla, Mexico.",
    "Born in Korea, I've called Charlotte, Duluth, Alpharetta, Beijing, and Seoul home before finding my way to Ithaca. Growing up across different cities and cultures has shaped my curiosity about people, the environments they inhabit, and what makes a place feel like home.",
    "Outside the studio, you'll find me climbing trees, playing acoustic guitar, meeting new friends on the tennis court, or throwing clay.",
  ],

  education: [
    {
      school: "Cornell University",
      college: "College of Architecture, Art, and Planning",
      location: "Ithaca, NY",
      dates: "Expected Dec 2029",
      degree: "Bachelor of Architecture",
      minors: "Minors in Real Estate and Fine Arts",
      gpa: "3.73/4.30"
    }
  ],

  experience: [
    {
      role: "Real Estate Investments Intern",
      organization: "NH Investment & Securities",
      dates: "Jun 2026 – Jul 2026",
      location: "Yeouido, Seoul",
      description: "I evaluated land acquisitions for a logistics center expansion and a hotel development. I prepared investor materials comparing financing structures, collateral, and investment risks."
    },
    {
      role: "Architecture Lead",
      organization: "CU Sustainable Design Project Team",
      dates: "Jan 2026 – Present",
      location: "Ithaca, NY",
      description: "I lead an eight-person architecture team designing modular bike shelters for Ithaca. We test the design with 3D-printed models and CNC-milled prototypes before building at full scale."
    },
    {
      role: "Construction Lead",
      organization: "Dragon Day 2026",
      dates: "Jan 2026 – Mar 2026",
      location: "Ithaca, NY",
      description: "I led a class of 77 students in designing and building a 100-foot installation on a $3,500 budget. We used fabric under tension to bring the “Veiled” concept to life and invited visitors to walk through the structure."
    },
    {
      role: "Housing Construction & Maintenance Volunteer",
      organization: "Second Wind Cottages",
      dates: "Aug 2025 – Present",
      location: "Ithaca, NY",
      description: "I volunteered monthly at this faith-based transitional housing community for formerly incarcerated and unhoused residents. I helped lay a community building’s gravel foundation, maintained the grounds, and cleared cottages for new residents."
    },
    {
      role: "Student Head Monitor",
      organization: "Cornell AAP Information Technology",
      dates: "Aug 2025 – Present",
      location: "Ithaca, NY",
      description: "I lead a team of 15 student workers at Cornell AAP. We handle large-format plotting, equipment checkout, software troubleshooting, and access to documentation spaces."
    },
    {
      role: "Construction Volunteer",
      organization: "Johns Creek Korean Church",
      dates: "Jun 2025, Jun 2024",
      location: "Ejido Zarahemla, Mexico",
      description: "I helped build wood-framed homes for local families, from framing walls and assembling roofs to installing sheathing and furnishing interiors. I also worked on solar-powered infrastructure and built custom furniture."
    },
    {
      role: "Mold & Analysis Subteam Member",
      organization: "CU Concrete Canoe Project Team",
      dates: "Aug 2024 – Present",
      location: "Ithaca, NY",
      description: "I studied how hull geometry and shell thickness affect buoyancy, strength, and weight. I also built segmented foam molds and helped cast and reinforce the concrete hull."
    },
    {
      role: "Community Group Leader",
      organization: "Cornell CRU",
      dates: "Aug 2024 – Present",
      location: "Ithaca, NY",
      description: "I lead a weekly Bible study for 20 students and mentor group members. I also took part in Palisades Fire relief work with Samaritan’s Purse."
    }
  ],

  // Example design studies. Replace these with your work in display order.
  // Give each project a unique, permanent slug for its link.
  projects: [
    {
      slug: "rain-rhythm",
      title: "Rain & Rhythm",
      year: "Fall 2026",
      subheading: "Artist Residency for Four Musicians",
      description: "At Lina Bo Bardi’s Casa de Vidro in São Paulo, rain falls through a central opening into a pool between four practice rooms. A channel carries the water through an 80-seat outdoor auditorium, where neighbors gather for performances. Behind the house, each musician has a quiet place to sit beside the water.",
      image: "images/rain-rhythm/model.webp",
      alt: "Overhead view of the residency model with a circular auditorium and blue water channels.",
      additional: [
        { image: "images/rain-rhythm/site.webp", alt: "Site model of the residency on the wooded slope around Casa de Vidro." },
        { image: "images/rain-rhythm/plan.webp", alt: "Floor plan showing the water channel connecting practice rooms and the auditorium." },
        { image: "images/rain-rhythm/section.webp", alt: "Long section through the sloping site in the rain." },
        { image: "images/rain-rhythm/views.webp", alt: "Four renderings of the living quarters, practice spaces and outdoor performance area." },
        { image: "images/rain-rhythm/detail.webp", alt: "Close view of a model building among trees." }
      ]
    },
    {
      slug: "tide-pavilion",
      title: "Tide Pavilion",
      year: "2025",
      subheading: "Cultural",
      description: "A curved wall hides the water on the approach to the pavilion. As the path turns, a low roof frames the Atlantic horizon and offers shade along the edge of the terrace.",
      image: "images/tide-pavilion.webp",
      alt: "A white curved wall leads to a shaded terrace overlooking the ocean."
    },
    {
      slug: "fjord-cabin",
      title: "Fjord Cabin",
      year: "2024",
      subheading: "Residential",
      description: "The cabin follows a narrow shelf in the rock between the pines. A single glazed gable looks out across the fjord while solid timber walls shelter the sleeping spaces from the trail.",
      image: "images/fjord-cabin.webp",
      alt: "A dark timber cabin with a glazed gable above a misty fjord."
    },
    {
      slug: "reading-room",
      title: "Forest Reading Room",
      year: "2024",
      subheading: "Public library",
      description: "The library pairs a wall of books with a wall of trees. Long reading tables sit next to the windows, and an oak stair leads to quieter seats above the main room.",
      image: "images/reading-room.webp",
      alt: "Light from full-height windows falls across oak reading tables and shelves."
    },
    {
      slug: "brick-hall",
      title: "Brick Hall",
      year: "2023",
      subheading: "Civic",
      description: "Tall brick piers carry the spacing of the surrounding townhouses along a new public hall. At street level the brickwork steps back to form a sheltered entrance facing the square.",
      image: "images/brick-hall.webp",
      alt: "Red brick piers frame the deep windows of a civic building on a tree-lined street."
    },
    {
      slug: "thermal-baths",
      title: "Thermal Baths",
      year: "2023",
      subheading: "Wellness",
      description: "A narrow opening in the roof draws daylight down one wall of the bathing room. As people move through the pool, reflected light travels across the stone.",
      image: "images/thermal-baths.webp",
      alt: "A skylight illuminates a stone wall beside a still green pool."
    }
  ]
};
