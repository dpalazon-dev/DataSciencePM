# Ontología: Data Science Project Management

192 nodos · 204 relaciones is-a · 93 relaciones no taxonómicas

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
    n2 -->|15| n6
    n7["Model Evaluation"]
    n2 -->|7| n7
    n8["Model Operations"]
    n2 -->|3| n8
    n9["Model Types"]
    n2 -->|2| n9
    n10["Responsible AI"]
    n2 -->|6| n10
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
    n22 -->|16| n17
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
    n44["Data Management"]
    n45["Data Drift"]
    n44 -->|2| n45
    n46["Data Quality"]
    n44 -->|3| n46
    n47["Data Science Ethics"]
    n48["Data Ownership"]
    n47 -->|2| n48
    n49["Data Validity"]
    n47 -->|2| n49
    n50["Model Bias"]
    n47 -->|2| n50
    n51["Data Science Metrics"]
    n52["Model Performance Metrics"]
    n51 -->|2| n52
    n53["Data Science Project Management"]
    n53 -->|29| n2
    n53 -->|46| n22
    n54["Life Cycle Models"]
    n53 -->|52| n54
    n55["Product Management"]
    n53 -->|15| n55
    n56["Project Practices"]
    n53 -->|56| n56
    n57["Teams and Roles"]
    n53 -->|37| n57
    n58["Data Science Roles"]
    n59["Data Analyst"]
    n58 -->|3| n59
    n60["Data Architect"]
    n58 -->|2| n60
    n61["Data Engineer"]
    n58 -->|7| n61
    n62["Data Science Manager"]
    n58 -->|2| n62
    n63["Data Science Project Manager"]
    n58 -->|3| n63
    n64["Data Scientist"]
    n58 -->|10| n64
    n65["Machine Learning Engineer"]
    n58 -->|5| n65
    n58 -->|3| n42
    n58 -->|4| n43
    n66["Project Manager"]
    n58 -->|2| n66
    n67["Data Science Tools"]
    n68["Data Visualization Tools"]
    n67 -->|2| n68
    n69["Delivery Strategies"]
    n69 -->|2| n21
    n70["Documentation Templates"]
    n71["Model Card"]
    n70 -->|2| n71
    n72["Large Language Model"]
    n5 -->|2| n72
    n73["Prompt Engineering"]
    n5 -->|2| n73
    n74["Vector Store Database"]
    n5 -->|2| n74
    n75["Hybrid Approaches"]
    n76["Agile-Waterfall Hybrid"]
    n75 -->|2| n76
    n77["Kanban Board"]
    n29 -->|4| n77
    n78["Work In Progress Limit"]
    n29 -->|2| n78
    n79["Life Cycle Concepts"]
    n80["Data Science Life Cycle"]
    n79 -->|9| n80
    n81["Data Science Workflow"]
    n79 -->|3| n81
    n82["Machine Learning Life Cycle"]
    n79 -->|6| n82
    n54 -->|3| n80
    n54 -->|2| n75
    n54 -->|15| n79
    n54 -->|2| n82
    n83["Process Model Phases"]
    n54 -->|29| n83
    n84["Process Models"]
    n54 -->|41| n84
    n85["Continuous Training"]
    n6 -->|3| n85
    n86["Data Monitoring"]
    n6 -->|5| n86
    n87["Model Governance"]
    n6 -->|3| n87
    n88["Model Performance Degradation"]
    n6 -->|3| n88
    n89["Model Performance Monitoring"]
    n6 -->|8| n89
    n90["Management Roles"]
    n90 -->|2| n62
    n91["A/B Testing"]
    n7 -->|4| n91
    n92["Black Box Model"]
    n9 -->|2| n92
    n93["Process Maturity"]
    n94["Ad Hoc Process"]
    n93 -->|2| n94
    n95["Business Understanding"]
    n83 -->|14| n95
    n96["Data Engineering"]
    n83 -->|2| n96
    n97["Data Ingestion"]
    n83 -->|2| n97
    n98["Data Preparation"]
    n83 -->|12| n98
    n99["Data Splitting"]
    n83 -->|2| n99
    n100["Data Understanding"]
    n83 -->|9| n100
    n101["Data Wrangling"]
    n83 -->|2| n101
    n102["Deployment"]
    n83 -->|15| n102
    n103["Development Phase"]
    n83 -->|2| n103
    n104["Evaluation"]
    n83 -->|11| n104
    n105["Exploration and Validation"]
    n83 -->|2| n105
    n106["Explore"]
    n83 -->|3| n106
    n107["Interpret"]
    n83 -->|3| n107
    n108["Model Deployment"]
    n83 -->|2| n108
    n109["Model Engineering"]
    n83 -->|2| n109
    n110["Model Packaging"]
    n83 -->|2| n110
    n111["Model Serving"]
    n83 -->|2| n111
    n112["Model Testing"]
    n83 -->|2| n112
    n113["Model Training"]
    n83 -->|2| n113
    n114["Modeling"]
    n83 -->|15| n114
    n115["Obtain"]
    n83 -->|4| n115
    n116["Problem Definition"]
    n83 -->|3| n116
    n117["Research Phase"]
    n83 -->|2| n117
    n118["Scrub"]
    n83 -->|2| n118
    n119["AI Life Cycle"]
    n84 -->|2| n119
    n120["CRISP-DM"]
    n84 -->|28| n120
    n121["CRISP-ML(Q)"]
    n84 -->|3| n121
    n84 -->|2| n80
    n122["Domino Data Science Life Cycle"]
    n84 -->|6| n122
    n123["Knowledge Discovery in Data Science (KDDS)"]
    n84 -->|2| n123
    n124["Knowledge Discovery in Databases (KDD)"]
    n84 -->|8| n124
    n125["OSEMN"]
    n84 -->|6| n125
    n126["SEMMA"]
    n84 -->|10| n126
    n127["Team Data Science Process (TDSP)"]
    n84 -->|11| n127
    n128["Waterfall"]
    n84 -->|8| n128
    n55 -->|2| n33
    n129["Product Management Artifacts"]
    n55 -->|2| n129
    n130["Product Management Practices"]
    n55 -->|7| n130
    n131["Product Management Roles"]
    n55 -->|3| n131
    n132["Product Roadmap"]
    n129 -->|2| n132
    n133["Backlog Management"]
    n130 -->|2| n133
    n134["Product Life Cycle Management"]
    n130 -->|2| n134
    n130 -->|4| n132
    n135["Value Proposition"]
    n130 -->|2| n135
    n131 -->|5| n1
    n136["AI Product Owner"]
    n131 -->|2| n136
    n137["Analytics Product Manager"]
    n131 -->|3| n137
    n138["Data Product Manager"]
    n131 -->|4| n138
    n139["Data Product Owner"]
    n131 -->|3| n139
    n140["Data Science Product Manager"]
    n131 -->|7| n140
    n141["Professional Fields"]
    n142["Software Engineering"]
    n141 -->|2| n142
    n143["Project Deliverables"]
    n144["Project Charter"]
    n143 -->|2| n144
    n145["Project Management Certifications"]
    n146["PRINCE2"]
    n145 -->|2| n146
    n147["Project Management Professional (PMP)"]
    n145 -->|2| n147
    n148["Project Management Practices"]
    n149["Risk Management"]
    n148 -->|3| n149
    n150["Stakeholder Management"]
    n148 -->|4| n150
    n151["Project Management Roles"]
    n151 -->|3| n63
    n152["Project Metrics"]
    n153["Key Performance Indicators (KPIs)"]
    n152 -->|2| n153
    n154["Project Outcomes"]
    n155["Data Science Project Failure"]
    n154 -->|3| n155
    n156["Project Planning"]
    n157["Data Science Project Roadmap"]
    n156 -->|3| n157
    n158["Feasibility Assessment"]
    n156 -->|2| n158
    n159["Machine Learning Canvas"]
    n156 -->|3| n159
    n160["Analysis Techniques"]
    n56 -->|2| n160
    n56 -->|6| n44
    n161["Data Science Documentation"]
    n56 -->|3| n161
    n56 -->|5| n47
    n56 -->|2| n51
    n56 -->|3| n67
    n56 -->|2| n69
    n56 -->|2| n70
    n56 -->|2| n8
    n56 -->|4| n93
    n56 -->|4| n143
    n56 -->|6| n148
    n56 -->|4| n152
    n56 -->|3| n154
    n56 -->|8| n156
    n162["Project Risk"]
    n56 -->|6| n162
    n163["Project Risk Management"]
    n56 -->|2| n163
    n164["Project Types"]
    n56 -->|3| n164
    n165["Quality Assurance"]
    n56 -->|3| n165
    n166["Reproducibility"]
    n56 -->|3| n166
    n167["Team Coordination"]
    n56 -->|2| n167
    n168["Team Practices"]
    n56 -->|2| n168
    n169["Deployment Gap"]
    n162 -->|2| n169
    n170["Project Roles"]
    n170 -->|2| n63
    n171["Regulatory Compliance"]
    n165 -->|2| n171
    n172["AI Governance Framework"]
    n10 -->|2| n172
    n173["Explainable AI"]
    n10 -->|4| n173
    n174["Increment"]
    n30 -->|2| n174
    n30 -->|3| n12
    n175["Sprint Backlog"]
    n30 -->|2| n175
    n176["Daily Scrum"]
    n31 -->|2| n176
    n177["Sprint"]
    n31 -->|5| n177
    n178["Sprint Planning"]
    n31 -->|3| n178
    n179["Sprint Retrospective"]
    n31 -->|4| n179
    n180["Sprint Review"]
    n31 -->|4| n180
    n181["Scrum Roles"]
    n182["Development Team"]
    n181 -->|2| n182
    n181 -->|5| n43
    n183["Scrum Master"]
    n181 -->|4| n183
    n184["Ad Hoc Data Science"]
    n32 -->|2| n184
    n185["Team Structure"]
    n186["Centralized Data Science Consultants"]
    n185 -->|2| n186
    n187["Centralized Data Science Team"]
    n185 -->|3| n187
    n188["Decentralized Data Science Team"]
    n185 -->|3| n188
    n57 -->|2| n41
    n57 -->|15| n58
    n189["Data Science Team"]
    n57 -->|2| n189
    n57 -->|2| n90
    n57 -->|6| n131
    n57 -->|4| n141
    n57 -->|2| n145
    n57 -->|3| n151
    n57 -->|2| n170
    n57 -->|6| n181
    n57 -->|3| n185
    n1 -.->|produces| n19
    n94 -.->|alternative to| n80
    n23 -.->|uses| n21
    n133 -.->|uses| n20
    n95 -.->|precedes| n100
    n95 -.->|uses| n159
    n120 -.->|alternative to| n126
    n120 -.->|compares with| n128
    n120 -.->|has phase| n95
    n120 -.->|has phase| n98
    n120 -.->|has phase| n100
    n120 -.->|has phase| n102
    n120 -.->|has phase| n104
    n120 -.->|has phase| n114
    n120 -.->|uses| n14
    n120 -.->|uses| n15
    n120 -.->|uses| n16
    n121 -.->|applies to| n82
    n35 -.->|part of| n37
    n186 -.->|alternative to| n188
    n59 -.->|compares with| n64
    n14 -.->|alternative to| n16
    n14 -.->|has phase| n40
    n14 -.->|performed by| n42
    n14 -.->|performed by| n43
    n14 -.->|uses| n35
    n14 -.->|uses| n39
    n96 -.->|has phase| n97
    n96 -.->|has phase| n99
    n96 -.->|has phase| n101
    n96 -.->|has phase| n105
    n96 -.->|precedes| n109
    n98 -.->|precedes| n114
    n138 -.->|compares with| n139
    n190["Software Engineer"]
    n64 -.->|compares with| n190
    n100 -.->|precedes| n98
    n169 -.->|causes| n155
    n104 -.->|precedes| n102
    n173 -.->|applies to| n92
    n158 -.->|part of| n95
    n15 -.->|alternative to| n16
    n15 -.->|uses| n77
    n15 -.->|uses| n78
    n124 -.->|compares with| n128
    n82 -.->|has phase| n108
    n6 -.->|uses| n85
    n6 -.->|uses| n86
    n6 -.->|uses| n89
    n108 -.->|has phase| n89
    n108 -.->|has phase| n111
    n109 -.->|has phase| n7
    n109 -.->|has phase| n110
    n109 -.->|has phase| n112
    n109 -.->|has phase| n113
    n109 -.->|precedes| n108
    n87 -.->|part of| n6
    n89 -.->|applies to| n88
    n89 -.->|causes| n113
    n114 -.->|precedes| n104
    n125 -.->|compares with| n120
    n125 -.->|has phase| n106
    n125 -.->|has phase| n107
    n125 -.->|has phase| n114
    n125 -.->|has phase| n115
    n125 -.->|has phase| n118
    n115 -.->|precedes| n118
    n191["People Management"]
    n191 -.->|performed by| n62
    n43 -.->|produces| n12
    n117 -.->|precedes| n103
    n126 -.->|alternative to| n120
    n126 -.->|compares with| n120
    n126 -.->|compares with| n124
    n126 -.->|compares with| n128
    n16 -.->|has phase| n177
    n16 -.->|performed by| n182
    n16 -.->|performed by| n43
    n16 -.->|performed by| n183
    n16 -.->|uses| n12
    n16 -.->|uses| n177
    n177 -.->|has phase| n176
    n177 -.->|has phase| n178
    n177 -.->|has phase| n179
    n177 -.->|has phase| n180
    n177 -.->|produces| n174
    n178 -.->|produces| n175
    n180 -.->|precedes| n179
    n127 -.->|compares with| n120
    n127 -.->|has phase| n95
    n127 -.->|has phase| n102
    n127 -.->|produces| n144
    n127 -.->|uses| n120
    n127 -.->|uses| n16
    n21 -.->|alternative to| n18
```

## Árbol taxonómico (is-a)

- Data Science Project Management
  - Project Practices
    - Project Planning
      - Data Science Project Roadmap
      - Machine Learning Canvas
      - Feasibility Assessment
    - Data Management
      - Data Quality
      - Data Drift
    - Project Management Practices
      - Stakeholder Management
      - Risk Management
    - Project Risk
      - Deployment Gap
    - Data Science Ethics
      - Data Ownership
      - Data Validity
      - Model Bias
    - Process Maturity
      - Ad Hoc Process
    - Project Deliverables
      - Project Charter
    - Project Metrics
      - Key Performance Indicators (KPIs)
    - Data Science Documentation
    - Data Science Tools
      - Data Visualization Tools
    - Project Outcomes
      - Data Science Project Failure
    - Project Types
    - Quality Assurance
      - Regulatory Compliance
    - Reproducibility
    - Analysis Techniques
    - Data Science Metrics
      - Model Performance Metrics
    - Delivery Strategies
      - Vertical Slicing
    - Documentation Templates
      - Model Card
    - Model Operations
    - Project Risk Management
    - Team Coordination
    - Team Practices
  - Life Cycle Models
    - Process Models
      - CRISP-DM
      - Team Data Science Process (TDSP)
      - SEMMA
      - Knowledge Discovery in Databases (KDD)
      - Waterfall
      - Domino Data Science Life Cycle
      - OSEMN
      - CRISP-ML(Q)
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
      - Problem Definition
      - Data Engineering
      - Data Ingestion
      - Data Splitting
      - Data Wrangling
      - Development Phase
      - Exploration and Validation
      - Model Deployment
      - Model Engineering
      - Model Packaging
      - Model Serving
      - Model Testing
      - Model Training
      - Research Phase
      - Scrub
    - Life Cycle Concepts
      - Data Science Life Cycle ↩ (ya visto)
      - Machine Learning Life Cycle
      - Data Science Workflow
    - Data Science Life Cycle ↩ (ya visto)
    - Hybrid Approaches
      - Agile-Waterfall Hybrid
    - Machine Learning Life Cycle ↩ (ya visto)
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
      - Model Performance Monitoring
      - Data Monitoring
      - Continuous Training
      - Model Governance
      - Model Performance Degradation
    - Model Evaluation
      - A/B Testing
    - Responsible AI
      - Explainable AI
      - AI Governance Framework
    - Generative AI Techniques
      - Large Language Model
      - Prompt Engineering
      - Vector Store Database
    - Model Operations ↩ (ya visto)
    - AI Ethics
    - AI Roles
      - AI Product Manager ↩ (ya visto)
    - Generative AI Project Management
    - Model Types
      - Black Box Model
  - Product Management
    - Product Management Practices
      - Product Roadmap
      - Backlog Management
      - Product Life Cycle Management
      - Value Proposition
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
- Evaluation —precedes→ Deployment  (w=5)
- Business Understanding —precedes→ Data Understanding  (w=4)
- Data Preparation —precedes→ Modeling  (w=4)
- Data Understanding —precedes→ Data Preparation  (w=4)
- Modeling —precedes→ Evaluation  (w=4)
- OSEMN —has phase→ Obtain  (w=4)
- SEMMA —compares with→ CRISP-DM  (w=4)
- Scrum —uses→ Product Backlog  (w=4)
- CRISP-DM —compares with→ Waterfall  (w=3)
- CRISP-ML(Q) —applies to→ Machine Learning Life Cycle  (w=3)
- Kanban —alternative to→ Scrum  (w=3)
- Machine Learning Operations (MLOps) —uses→ Continuous Training  (w=3)
- Machine Learning Operations (MLOps) —uses→ Data Monitoring  (w=3)
- OSEMN —has phase→ Interpret  (w=3)
- Scrum —performed by→ Product Owner  (w=3)
- Scrum —performed by→ Scrum Master  (w=3)
- Sprint —has phase→ Sprint Retrospective  (w=3)
- Sprint —has phase→ Sprint Review  (w=3)
- AI Product Manager —produces→ Minimum Viable Product (MVP)  (w=2)
- Ad Hoc Process —alternative to→ Data Science Life Cycle  (w=2)
- Agile Data Science —uses→ Vertical Slicing  (w=2)
- Backlog Management —uses→ User Story  (w=2)
- Business Understanding —uses→ Machine Learning Canvas  (w=2)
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
- Data Engineering —has phase→ Data Ingestion  (w=2)
- Data Engineering —has phase→ Data Splitting  (w=2)
- Data Engineering —has phase→ Data Wrangling  (w=2)
- Data Engineering —has phase→ Exploration and Validation  (w=2)
- Data Engineering —precedes→ Model Engineering  (w=2)
- Data Product Manager —compares with→ Data Product Owner  (w=2)
- Data Scientist —compares with→ Software Engineer  (w=2)
- Deployment Gap —causes→ Data Science Project Failure  (w=2)
- Explainable AI —applies to→ Black Box Model  (w=2)
- Feasibility Assessment —part of→ Business Understanding  (w=2)
- Kanban —uses→ Kanban Board  (w=2)
- Kanban —uses→ Work In Progress Limit  (w=2)
- Knowledge Discovery in Databases (KDD) —compares with→ Waterfall  (w=2)
- Machine Learning Life Cycle —has phase→ Model Deployment  (w=2)
- Machine Learning Operations (MLOps) —uses→ Model Performance Monitoring  (w=2)
- Model Deployment —has phase→ Model Performance Monitoring  (w=2)
- Model Deployment —has phase→ Model Serving  (w=2)
- Model Engineering —has phase→ Model Evaluation  (w=2)
- Model Engineering —has phase→ Model Packaging  (w=2)
- Model Engineering —has phase→ Model Testing  (w=2)
- Model Engineering —has phase→ Model Training  (w=2)
- Model Engineering —precedes→ Model Deployment  (w=2)
- Model Governance —part of→ Machine Learning Operations (MLOps)  (w=2)
- Model Performance Monitoring —applies to→ Model Performance Degradation  (w=2)
- Model Performance Monitoring —causes→ Model Training  (w=2)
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
- Team Data Science Process (TDSP) —produces→ Project Charter  (w=2)
- Team Data Science Process (TDSP) —uses→ CRISP-DM  (w=2)
- Team Data Science Process (TDSP) —uses→ Scrum  (w=2)
- Vertical Slicing —alternative to→ Horizontal Slicing  (w=2)
