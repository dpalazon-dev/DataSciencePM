# Ontología: Data Science Project Management

163 nodos · 175 relaciones is-a · 69 relaciones no taxonómicas

```mermaid
flowchart TD
    n0["AI Roles"]
    n1["AI Product Manager"]
    n0 -->|2| n1
    n2["AI and ML Project Management"]
    n3["AI Ethics"]
    n2 -->|2| n3
    n2 -->|2| n0
    n4["Generative AI Project Management"]
    n2 -->|2| n4
    n5["Generative AI Techniques"]
    n2 -->|3| n5
    n6["Machine Learning Operations (MLOps)"]
    n2 -->|8| n6
    n7["Model Evaluation"]
    n2 -->|2| n7
    n8["Model Operations"]
    n2 -->|2| n8
    n9["Model Types"]
    n2 -->|2| n9
    n10["Responsible AI"]
    n2 -->|4| n10
    n11["Agile Artifacts"]
    n12["Product Backlog"]
    n11 -->|2| n12
    n13["Agile Frameworks"]
    n14["Data Driven Scrum"]
    n13 -->|27| n14
    n15["Kanban"]
    n13 -->|17| n15
    n16["Scrum"]
    n13 -->|30| n16
    n17["Agile Practices"]
    n18["Horizontal Slicing"]
    n17 -->|2| n18
    n19["Minimum Viable Product (MVP)"]
    n17 -->|4| n19
    n20["User Story"]
    n17 -->|5| n20
    n21["Vertical Slicing"]
    n17 -->|4| n21
    n22["Agile and Iterative Methods"]
    n22 -->|2| n11
    n23["Agile Data Science"]
    n22 -->|6| n23
    n22 -->|34| n13
    n22 -->|15| n17
    n24["Coordination Framework"]
    n22 -->|2| n24
    n25["Data Driven Scrum Activities"]
    n22 -->|2| n25
    n26["Data Driven Scrum Artifacts"]
    n22 -->|3| n26
    n27["Data Driven Scrum Events"]
    n22 -->|2| n27
    n28["Iteration Practices"]
    n22 -->|2| n28
    n29["Kanban Practices"]
    n22 -->|4| n29
    n30["Scrum Artifacts"]
    n22 -->|3| n30
    n31["Scrum Events"]
    n22 -->|6| n31
    n32["Team Process Categories"]
    n22 -->|2| n32
    n33["Analytics Frameworks"]
    n34["DIKW Pyramid"]
    n33 -->|2| n34
    n35["Capability-Based Iteration"]
    n25 -->|2| n35
    n36["Create-Observe-Analyze Cycle"]
    n25 -->|2| n36
    n37["Product Increment"]
    n25 -->|2| n37
    n38["Backlog Item"]
    n26 -->|2| n38
    n39["Task Board"]
    n26 -->|2| n39
    n40["Iteration"]
    n27 -->|2| n40
    n41["Data Driven Scrum Roles"]
    n42["Process Expert"]
    n41 -->|2| n42
    n43["Product Owner"]
    n41 -->|2| n43
    n44["Data Science Ethics"]
    n45["Data Ownership"]
    n44 -->|2| n45
    n46["Data Validity"]
    n44 -->|2| n46
    n47["Model Bias"]
    n44 -->|2| n47
    n48["Data Science Metrics"]
    n49["Model Performance Metrics"]
    n48 -->|2| n49
    n50["Data Science Project Management"]
    n50 -->|21| n2
    n50 -->|45| n22
    n51["Life Cycle Models"]
    n50 -->|43| n51
    n52["Product Management"]
    n50 -->|13| n52
    n53["Project Practices"]
    n50 -->|49| n53
    n54["Teams and Roles"]
    n50 -->|36| n54
    n55["Data Science Roles"]
    n56["Data Analyst"]
    n55 -->|3| n56
    n57["Data Architect"]
    n55 -->|2| n57
    n58["Data Engineer"]
    n55 -->|7| n58
    n59["Data Science Manager"]
    n55 -->|2| n59
    n60["Data Science Project Manager"]
    n55 -->|3| n60
    n61["Data Scientist"]
    n55 -->|10| n61
    n62["Machine Learning Engineer"]
    n55 -->|5| n62
    n55 -->|3| n42
    n55 -->|4| n43
    n63["Project Manager"]
    n55 -->|2| n63
    n64["Data Science Tools"]
    n65["Data Visualization Tools"]
    n64 -->|2| n65
    n66["Delivery Strategies"]
    n66 -->|2| n21
    n67["Large Language Model"]
    n5 -->|2| n67
    n68["Prompt Engineering"]
    n5 -->|2| n68
    n69["Vector Store Database"]
    n5 -->|2| n69
    n70["Hybrid Approaches"]
    n71["Agile-Waterfall Hybrid"]
    n70 -->|2| n71
    n72["Kanban Board"]
    n29 -->|4| n72
    n73["Work In Progress Limit"]
    n29 -->|2| n73
    n74["Life Cycle Concepts"]
    n75["Data Science Life Cycle"]
    n74 -->|9| n75
    n76["Data Science Workflow"]
    n74 -->|2| n76
    n77["Machine Learning Life Cycle"]
    n74 -->|2| n77
    n51 -->|3| n75
    n51 -->|2| n70
    n51 -->|11| n74
    n51 -->|2| n77
    n78["Process Model Phases"]
    n51 -->|24| n78
    n79["Process Models"]
    n51 -->|36| n79
    n80["Data Monitoring"]
    n6 -->|2| n80
    n81["Model Performance Monitoring"]
    n6 -->|2| n81
    n82["Management Roles"]
    n82 -->|2| n59
    n83["A/B Testing"]
    n7 -->|2| n83
    n84["Black Box Model"]
    n9 -->|2| n84
    n85["Process Maturity"]
    n86["Ad Hoc Process"]
    n85 -->|2| n86
    n87["Business Understanding"]
    n78 -->|12| n87
    n88["Data Preparation"]
    n78 -->|11| n88
    n89["Data Understanding"]
    n78 -->|8| n89
    n90["Deployment"]
    n78 -->|14| n90
    n91["Development Phase"]
    n78 -->|2| n91
    n92["Evaluation"]
    n78 -->|10| n92
    n93["Explore"]
    n78 -->|3| n93
    n94["Interpret"]
    n78 -->|3| n94
    n95["Modeling"]
    n78 -->|14| n95
    n96["Obtain"]
    n78 -->|4| n96
    n97["Problem Definition"]
    n78 -->|2| n97
    n98["Research Phase"]
    n78 -->|2| n98
    n99["Scrub"]
    n78 -->|2| n99
    n100["AI Life Cycle"]
    n79 -->|2| n100
    n101["CRISP-DM"]
    n79 -->|28| n101
    n79 -->|2| n75
    n102["Domino Data Science Life Cycle"]
    n79 -->|6| n102
    n103["Knowledge Discovery in Data Science (KDDS)"]
    n79 -->|2| n103
    n104["Knowledge Discovery in Databases (KDD)"]
    n79 -->|8| n104
    n105["OSEMN"]
    n79 -->|6| n105
    n106["SEMMA"]
    n79 -->|10| n106
    n107["Team Data Science Process (TDSP)"]
    n79 -->|10| n107
    n108["Waterfall"]
    n79 -->|8| n108
    n52 -->|2| n33
    n109["Product Management Artifacts"]
    n52 -->|2| n109
    n110["Product Management Practices"]
    n52 -->|5| n110
    n111["Product Management Roles"]
    n52 -->|3| n111
    n112["Product Roadmap"]
    n109 -->|2| n112
    n113["Backlog Management"]
    n110 -->|2| n113
    n114["Product Life Cycle Management"]
    n110 -->|2| n114
    n110 -->|4| n112
    n111 -->|5| n1
    n115["AI Product Owner"]
    n111 -->|2| n115
    n116["Analytics Product Manager"]
    n111 -->|3| n116
    n117["Data Product Manager"]
    n111 -->|4| n117
    n118["Data Product Owner"]
    n111 -->|3| n118
    n119["Data Science Product Manager"]
    n111 -->|7| n119
    n120["Professional Fields"]
    n121["Software Engineering"]
    n120 -->|2| n121
    n122["Project Management Certifications"]
    n123["PRINCE2"]
    n122 -->|2| n123
    n124["Project Management Professional (PMP)"]
    n122 -->|2| n124
    n125["Project Management Practices"]
    n126["Risk Management"]
    n125 -->|2| n126
    n127["Stakeholder Management"]
    n125 -->|3| n127
    n128["Project Management Roles"]
    n128 -->|3| n60
    n129["Project Outcomes"]
    n130["Data Science Project Failure"]
    n129 -->|2| n130
    n131["Project Planning"]
    n132["Data Science Project Roadmap"]
    n131 -->|3| n132
    n133["Analysis Techniques"]
    n53 -->|2| n133
    n134["Data Management"]
    n53 -->|2| n134
    n53 -->|5| n44
    n53 -->|2| n48
    n53 -->|3| n64
    n53 -->|2| n66
    n53 -->|2| n8
    n53 -->|2| n85
    n135["Project Deliverables"]
    n53 -->|2| n135
    n53 -->|3| n125
    n136["Project Metrics"]
    n53 -->|2| n136
    n53 -->|2| n129
    n53 -->|5| n131
    n137["Project Risk"]
    n53 -->|3| n137
    n138["Project Risk Management"]
    n53 -->|2| n138
    n139["Project Types"]
    n53 -->|2| n139
    n140["Team Coordination"]
    n53 -->|2| n140
    n141["Team Practices"]
    n53 -->|2| n141
    n142["Project Roles"]
    n142 -->|2| n60
    n143["AI Governance Framework"]
    n10 -->|2| n143
    n144["Explainable AI"]
    n10 -->|2| n144
    n145["Increment"]
    n30 -->|2| n145
    n30 -->|3| n12
    n146["Sprint Backlog"]
    n30 -->|2| n146
    n147["Daily Scrum"]
    n31 -->|2| n147
    n148["Sprint"]
    n31 -->|5| n148
    n149["Sprint Planning"]
    n31 -->|3| n149
    n150["Sprint Retrospective"]
    n31 -->|4| n150
    n151["Sprint Review"]
    n31 -->|4| n151
    n152["Scrum Roles"]
    n153["Development Team"]
    n152 -->|2| n153
    n152 -->|5| n43
    n154["Scrum Master"]
    n152 -->|4| n154
    n155["Ad Hoc Data Science"]
    n32 -->|2| n155
    n156["Team Structure"]
    n157["Centralized Data Science Consultants"]
    n156 -->|2| n157
    n158["Centralized Data Science Team"]
    n156 -->|3| n158
    n159["Decentralized Data Science Team"]
    n156 -->|3| n159
    n54 -->|2| n41
    n54 -->|15| n55
    n160["Data Science Team"]
    n54 -->|2| n160
    n54 -->|2| n82
    n54 -->|6| n111
    n54 -->|3| n120
    n54 -->|2| n122
    n54 -->|3| n128
    n54 -->|2| n142
    n54 -->|6| n152
    n54 -->|3| n156
    n1 -.->|produces| n19
    n86 -.->|alternative to| n75
    n23 -.->|uses| n21
    n113 -.->|uses| n20
    n87 -.->|precedes| n89
    n101 -.->|alternative to| n106
    n101 -.->|compares with| n108
    n101 -.->|has phase| n87
    n101 -.->|has phase| n88
    n101 -.->|has phase| n89
    n101 -.->|has phase| n90
    n101 -.->|has phase| n92
    n101 -.->|has phase| n95
    n101 -.->|uses| n14
    n101 -.->|uses| n15
    n101 -.->|uses| n16
    n35 -.->|part of| n37
    n157 -.->|alternative to| n159
    n56 -.->|compares with| n61
    n14 -.->|alternative to| n16
    n14 -.->|has phase| n40
    n14 -.->|performed by| n42
    n14 -.->|performed by| n43
    n14 -.->|uses| n35
    n14 -.->|uses| n39
    n88 -.->|precedes| n95
    n117 -.->|compares with| n118
    n161["Software Engineer"]
    n61 -.->|compares with| n161
    n89 -.->|precedes| n88
    n92 -.->|precedes| n90
    n144 -.->|applies to| n84
    n15 -.->|alternative to| n16
    n15 -.->|uses| n72
    n15 -.->|uses| n73
    n104 -.->|compares with| n108
    n95 -.->|precedes| n92
    n105 -.->|compares with| n101
    n105 -.->|has phase| n93
    n105 -.->|has phase| n94
    n105 -.->|has phase| n95
    n105 -.->|has phase| n96
    n105 -.->|has phase| n99
    n96 -.->|precedes| n99
    n162["People Management"]
    n162 -.->|performed by| n59
    n43 -.->|produces| n12
    n98 -.->|precedes| n91
    n106 -.->|alternative to| n101
    n106 -.->|compares with| n101
    n106 -.->|compares with| n104
    n106 -.->|compares with| n108
    n16 -.->|has phase| n148
    n16 -.->|performed by| n153
    n16 -.->|performed by| n43
    n16 -.->|performed by| n154
    n16 -.->|uses| n12
    n16 -.->|uses| n148
    n148 -.->|has phase| n147
    n148 -.->|has phase| n149
    n148 -.->|has phase| n150
    n148 -.->|has phase| n151
    n148 -.->|produces| n145
    n149 -.->|produces| n146
    n151 -.->|precedes| n150
    n107 -.->|compares with| n101
    n107 -.->|has phase| n87
    n107 -.->|has phase| n90
    n107 -.->|uses| n101
    n107 -.->|uses| n16
    n21 -.->|alternative to| n18
```

## Árbol taxonómico (is-a)

- Data Science Project Management
  - Project Practices
    - Data Science Ethics
      - Data Ownership
      - Data Validity
      - Model Bias
    - Project Planning
      - Data Science Project Roadmap
    - Data Science Tools
      - Data Visualization Tools
    - Project Management Practices
      - Stakeholder Management
      - Risk Management
    - Project Risk
    - Analysis Techniques
    - Data Management
    - Data Science Metrics
      - Model Performance Metrics
    - Delivery Strategies
      - Vertical Slicing
    - Model Operations
    - Process Maturity
      - Ad Hoc Process
    - Project Deliverables
    - Project Metrics
    - Project Outcomes
      - Data Science Project Failure
    - Project Risk Management
    - Project Types
    - Team Coordination
    - Team Practices
  - Agile and Iterative Methods
    - Agile Frameworks
      - Scrum
      - Data Driven Scrum
      - Kanban
    - Agile Practices
      - User Story
      - Minimum Viable Product (MVP)
      - Vertical Slicing ↩ (ya visto)
      - Horizontal Slicing
    - Agile Data Science
    - Scrum Events
      - Sprint
      - Sprint Retrospective
      - Sprint Review
      - Sprint Planning
      - Daily Scrum
    - Kanban Practices
      - Kanban Board
      - Work In Progress Limit
    - Data Driven Scrum Artifacts
      - Backlog Item
      - Task Board
    - Scrum Artifacts
      - Product Backlog
      - Increment
      - Sprint Backlog
    - Agile Artifacts
      - Product Backlog ↩ (ya visto)
    - Coordination Framework
    - Data Driven Scrum Activities
      - Capability-Based Iteration
      - Create-Observe-Analyze Cycle
      - Product Increment
    - Data Driven Scrum Events
      - Iteration
    - Iteration Practices
    - Team Process Categories
      - Ad Hoc Data Science
  - Life Cycle Models
    - Process Models
      - CRISP-DM
      - SEMMA
      - Team Data Science Process (TDSP)
      - Knowledge Discovery in Databases (KDD)
      - Waterfall
      - Domino Data Science Life Cycle
      - OSEMN
      - AI Life Cycle
      - Data Science Life Cycle
      - Knowledge Discovery in Data Science (KDDS)
    - Process Model Phases
      - Deployment
      - Modeling
      - Business Understanding
      - Data Preparation
      - Evaluation
      - Data Understanding
      - Obtain
      - Explore
      - Interpret
      - Development Phase
      - Problem Definition
      - Research Phase
      - Scrub
    - Life Cycle Concepts
      - Data Science Life Cycle ↩ (ya visto)
      - Data Science Workflow
      - Machine Learning Life Cycle
    - Data Science Life Cycle ↩ (ya visto)
    - Hybrid Approaches
      - Agile-Waterfall Hybrid
    - Machine Learning Life Cycle ↩ (ya visto)
  - Teams and Roles
    - Data Science Roles
      - Data Scientist
      - Data Engineer
      - Machine Learning Engineer
      - Product Owner
      - Data Analyst
      - Data Science Project Manager
      - Process Expert
      - Data Architect
      - Data Science Manager
      - Project Manager
    - Product Management Roles
      - Data Science Product Manager
      - AI Product Manager
      - Data Product Manager
      - Analytics Product Manager
      - Data Product Owner
      - AI Product Owner
    - Scrum Roles
      - Product Owner ↩ (ya visto)
      - Scrum Master
      - Development Team
    - Professional Fields
      - Software Engineering
    - Project Management Roles
      - Data Science Project Manager ↩ (ya visto)
    - Team Structure
      - Centralized Data Science Team
      - Decentralized Data Science Team
      - Centralized Data Science Consultants
    - Data Driven Scrum Roles
      - Process Expert ↩ (ya visto)
      - Product Owner ↩ (ya visto)
    - Data Science Team
    - Management Roles
      - Data Science Manager ↩ (ya visto)
    - Project Management Certifications
      - PRINCE2
      - Project Management Professional (PMP)
    - Project Roles
      - Data Science Project Manager ↩ (ya visto)
  - AI and ML Project Management
    - Machine Learning Operations (MLOps)
      - Data Monitoring
      - Model Performance Monitoring
    - Responsible AI
      - AI Governance Framework
      - Explainable AI
    - Generative AI Techniques
      - Large Language Model
      - Prompt Engineering
      - Vector Store Database
    - AI Ethics
    - AI Roles
      - AI Product Manager ↩ (ya visto)
    - Generative AI Project Management
    - Model Evaluation
      - A/B Testing
    - Model Operations ↩ (ya visto)
    - Model Types
      - Black Box Model
  - Product Management
    - Product Management Practices
      - Product Roadmap
      - Backlog Management
      - Product Life Cycle Management
    - Product Management Roles ↩ (ya visto)
    - Analytics Frameworks
      - DIKW Pyramid
    - Product Management Artifacts
      - Product Roadmap ↩ (ya visto)
- People Management
- Software Engineer

## Relaciones no taxonómicas (heterarquía)

- Data Driven Scrum —alternative to→ Scrum  (w=11)
- CRISP-DM —has phase→ Business Understanding  (w=10)
- CRISP-DM —has phase→ Data Preparation  (w=10)
- CRISP-DM —has phase→ Deployment  (w=10)
- CRISP-DM —has phase→ Evaluation  (w=9)
- CRISP-DM —has phase→ Data Understanding  (w=8)
- CRISP-DM —has phase→ Modeling  (w=8)
- Evaluation —precedes→ Deployment  (w=4)
- OSEMN —has phase→ Obtain  (w=4)
- SEMMA —compares with→ CRISP-DM  (w=4)
- Scrum —uses→ Product Backlog  (w=4)
- Business Understanding —precedes→ Data Understanding  (w=3)
- CRISP-DM —compares with→ Waterfall  (w=3)
- Data Preparation —precedes→ Modeling  (w=3)
- Data Understanding —precedes→ Data Preparation  (w=3)
- Kanban —alternative to→ Scrum  (w=3)
- Modeling —precedes→ Evaluation  (w=3)
- OSEMN —has phase→ Interpret  (w=3)
- Scrum —performed by→ Product Owner  (w=3)
- Scrum —performed by→ Scrum Master  (w=3)
- Sprint —has phase→ Sprint Retrospective  (w=3)
- Sprint —has phase→ Sprint Review  (w=3)
- AI Product Manager —produces→ Minimum Viable Product (MVP)  (w=2)
- Ad Hoc Process —alternative to→ Data Science Life Cycle  (w=2)
- Agile Data Science —uses→ Vertical Slicing  (w=2)
- Backlog Management —uses→ User Story  (w=2)
- CRISP-DM —alternative to→ SEMMA  (w=2)
- CRISP-DM —uses→ Data Driven Scrum  (w=2)
- CRISP-DM —uses→ Kanban  (w=2)
- CRISP-DM —uses→ Scrum  (w=2)
- Capability-Based Iteration —part of→ Product Increment  (w=2)
- Centralized Data Science Consultants —alternative to→ Decentralized Data Science Team  (w=2)
- Data Analyst —compares with→ Data Scientist  (w=2)
- Data Driven Scrum —has phase→ Iteration  (w=2)
- Data Driven Scrum —performed by→ Process Expert  (w=2)
- Data Driven Scrum —performed by→ Product Owner  (w=2)
- Data Driven Scrum —uses→ Capability-Based Iteration  (w=2)
- Data Driven Scrum —uses→ Task Board  (w=2)
- Data Product Manager —compares with→ Data Product Owner  (w=2)
- Data Scientist —compares with→ Software Engineer  (w=2)
- Explainable AI —applies to→ Black Box Model  (w=2)
- Kanban —uses→ Kanban Board  (w=2)
- Kanban —uses→ Work In Progress Limit  (w=2)
- Knowledge Discovery in Databases (KDD) —compares with→ Waterfall  (w=2)
- OSEMN —compares with→ CRISP-DM  (w=2)
- OSEMN —has phase→ Explore  (w=2)
- OSEMN —has phase→ Modeling  (w=2)
- OSEMN —has phase→ Scrub  (w=2)
- Obtain —precedes→ Scrub  (w=2)
- People Management —performed by→ Data Science Manager  (w=2)
- Product Owner —produces→ Product Backlog  (w=2)
- Research Phase —precedes→ Development Phase  (w=2)
- SEMMA —alternative to→ CRISP-DM  (w=2)
- SEMMA —compares with→ Knowledge Discovery in Databases (KDD)  (w=2)
- SEMMA —compares with→ Waterfall  (w=2)
- Scrum —has phase→ Sprint  (w=2)
- Scrum —performed by→ Development Team  (w=2)
- Scrum —uses→ Sprint  (w=2)
- Sprint —has phase→ Daily Scrum  (w=2)
- Sprint —has phase→ Sprint Planning  (w=2)
- Sprint —produces→ Increment  (w=2)
- Sprint Planning —produces→ Sprint Backlog  (w=2)
- Sprint Review —precedes→ Sprint Retrospective  (w=2)
- Team Data Science Process (TDSP) —compares with→ CRISP-DM  (w=2)
- Team Data Science Process (TDSP) —has phase→ Business Understanding  (w=2)
- Team Data Science Process (TDSP) —has phase→ Deployment  (w=2)
- Team Data Science Process (TDSP) —uses→ CRISP-DM  (w=2)
- Team Data Science Process (TDSP) —uses→ Scrum  (w=2)
- Vertical Slicing —alternative to→ Horizontal Slicing  (w=2)
