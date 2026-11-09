# Ontología: Data Science Project Management

425 nodos · 469 relaciones is-a · 136 relaciones no taxonómicas

```mermaid
flowchart TD
    n0["AI Roles"]
    n1["AI Product Manager"]
    n0 -->|2| n1
    n2["AI and ML Project Management"]
    n3["AI Ethics"]
    n2 -->|2| n3
    n2 -->|2| n0
    n4["Analytics Techniques"]
    n2 -->|6| n4
    n5["Analytics Types"]
    n2 -->|15| n5
    n6["Big Data"]
    n2 -->|13| n6
    n7["Big Data Characteristics"]
    n2 -->|2| n7
    n8["Data Science"]
    n2 -->|13| n8
    n9["Generative AI Project Management"]
    n2 -->|2| n9
    n10["Generative AI Techniques"]
    n2 -->|3| n10
    n11["Machine Learning"]
    n2 -->|5| n11
    n12["Machine Learning Operations (MLOps)"]
    n2 -->|15| n12
    n13["Model Development"]
    n2 -->|2| n13
    n14["Model Evaluation"]
    n2 -->|12| n14
    n15["Model Operations"]
    n2 -->|8| n15
    n16["Model Types"]
    n2 -->|2| n16
    n17["Responsible AI"]
    n2 -->|17| n17
    n18["Adoption"]
    n19["Early Adopters"]
    n18 -->|3| n19
    n20["Early Majority"]
    n18 -->|2| n20
    n21["Observability"]
    n18 -->|2| n21
    n22["Relative Advantage"]
    n18 -->|2| n22
    n23["Tipping Point"]
    n18 -->|2| n23
    n24["Agile Artifacts"]
    n25["Product Backlog"]
    n24 -->|2| n25
    n26["Agile Frameworks"]
    n27["Data Driven Scrum"]
    n26 -->|27| n27
    n28["Kanban"]
    n26 -->|17| n28
    n29["Scrum"]
    n26 -->|31| n29
    n30["Agile Practices"]
    n31["Horizontal Slicing"]
    n30 -->|2| n31
    n32["Minimum Viable Product (MVP)"]
    n30 -->|4| n32
    n33["User Story"]
    n30 -->|5| n33
    n34["Vertical Slicing"]
    n30 -->|4| n34
    n35["Agile and Iterative Methods"]
    n36["Agile"]
    n35 -->|2| n36
    n35 -->|3| n24
    n37["Agile Data Science"]
    n35 -->|7| n37
    n35 -->|35| n26
    n35 -->|18| n30
    n38["Coordination Framework"]
    n35 -->|2| n38
    n39["Data Driven Scrum Activities"]
    n35 -->|2| n39
    n40["Data Driven Scrum Artifacts"]
    n35 -->|3| n40
    n41["Data Driven Scrum Events"]
    n35 -->|2| n41
    n42["Iteration Practices"]
    n35 -->|2| n42
    n43["Kanban Practices"]
    n35 -->|4| n43
    n44["Scrum Artifacts"]
    n35 -->|3| n44
    n45["Scrum Events"]
    n35 -->|6| n45
    n46["Team Process Categories"]
    n35 -->|2| n46
    n47["Analytics Frameworks"]
    n48["DIKW Pyramid"]
    n47 -->|2| n48
    n49["Clustering"]
    n4 -->|4| n49
    n50["Data Mashups"]
    n4 -->|2| n50
    n51["Sentiment Analysis"]
    n4 -->|2| n51
    n52["Business Intelligence"]
    n5 -->|12| n52
    n53["Descriptive Analytics"]
    n5 -->|2| n53
    n54["Predictive Analytics"]
    n5 -->|8| n54
    n55["Prescriptive Analytics"]
    n5 -->|3| n55
    n56["Variety"]
    n7 -->|2| n56
    n57["Velocity"]
    n7 -->|2| n57
    n58["Volume"]
    n7 -->|2| n58
    n59["Change Models"]
    n60["Diffusion of Innovations"]
    n59 -->|3| n60
    n61["Kotter Eight Errors"]
    n59 -->|4| n61
    n62["Kotter Eight Stage Process"]
    n59 -->|5| n62
    n63["Change Practices"]
    n64["Anchoring Change"]
    n63 -->|2| n64
    n65["Change Communication"]
    n63 -->|8| n65
    n66["Change Vision"]
    n63 -->|11| n66
    n67["Complacency"]
    n63 -->|2| n67
    n68["Dissatisfaction with Status Quo"]
    n63 -->|4| n68
    n69["Guiding Coalition"]
    n63 -->|6| n69
    n70["Sense of Urgency"]
    n63 -->|4| n70
    n71["Short-Term Wins"]
    n63 -->|2| n71
    n72["Critical Success Factors"]
    n73["Evolution Not Revolution"]
    n72 -->|2| n73
    n74["Executive Sponsorship"]
    n72 -->|4| n74
    n75["Leadership Alignment"]
    n72 -->|3| n75
    n76["Orientation and Training"]
    n72 -->|2| n76
    n77["Stakeholder Engagement"]
    n72 -->|3| n77
    n78["Data Architecture"]
    n79["Data Lake"]
    n78 -->|6| n79
    n80["Data Modeling"]
    n78 -->|5| n80
    n81["Data Swamp"]
    n78 -->|3| n81
    n82["Data Warehouse"]
    n78 -->|16| n82
    n83["ELT"]
    n78 -->|2| n83
    n84["ETL"]
    n78 -->|2| n84
    n85["Enterprise Architecture"]
    n78 -->|6| n85
    n86["Internet of Things"]
    n78 -->|2| n86
    n87["Capability-Based Iteration"]
    n39 -->|2| n87
    n88["Create-Observe-Analyze Cycle"]
    n39 -->|2| n88
    n89["Product Increment"]
    n39 -->|2| n89
    n90["Backlog Item"]
    n40 -->|2| n90
    n91["Task Board"]
    n40 -->|2| n91
    n92["Iteration"]
    n41 -->|2| n92
    n93["Data Driven Scrum Roles"]
    n94["Process Expert"]
    n93 -->|2| n94
    n95["Product Owner"]
    n93 -->|2| n95
    n96["Data Ethics"]
    n97["Beneficence"]
    n96 -->|2| n97
    n98["Code of Ethics"]
    n96 -->|2| n98
    n99["Data Handling Ethics"]
    n96 -->|11| n99
    n100["Ethical Data Culture"]
    n96 -->|2| n100
    n101["Ethics Training"]
    n96 -->|2| n101
    n102["Justice"]
    n96 -->|3| n102
    n103["Respect for Persons"]
    n96 -->|2| n103
    n104["Social Responsibility"]
    n96 -->|3| n104
    n105["Data Governance"]
    n105 -->|11| n96
    n106["Data Management"]
    n105 -->|14| n106
    n107["Data Policy"]
    n105 -->|9| n107
    n108["Data Privacy"]
    n105 -->|20| n108
    n109["Data Quality"]
    n105 -->|56| n109
    n110["Data Quality Dimensions"]
    n105 -->|10| n110
    n111["Data Standards"]
    n105 -->|21| n111
    n112["Data Stewardship"]
    n105 -->|15| n112
    n113["Frameworks"]
    n105 -->|6| n113
    n114["Governance Activities"]
    n105 -->|72| n114
    n115["Governance Artifacts"]
    n105 -->|17| n115
    n116["Governance Bodies"]
    n105 -->|8| n116
    n117["Governance Concepts"]
    n105 -->|20| n117
    n118["Operating Models"]
    n105 -->|2| n118
    n119["Data Governance Roles"]
    n120["Business Data Steward"]
    n119 -->|3| n120
    n121["Chief Data Officer (CDO)"]
    n119 -->|14| n121
    n122["Chief Information Officer"]
    n119 -->|2| n122
    n123["Coordinating Data Steward"]
    n119 -->|2| n123
    n124["Data Governance Council"]
    n119 -->|3| n124
    n125["Data Governance Office"]
    n119 -->|2| n125
    n126["Data Governance Steering Committee"]
    n119 -->|2| n126
    n127["Data Owner"]
    n119 -->|6| n127
    n128["Data Steward"]
    n119 -->|30| n128
    n129["Domain Expert"]
    n119 -->|8| n129
    n130["Executive Data Steward"]
    n119 -->|2| n130
    n131["Executive Sponsor"]
    n119 -->|10| n131
    n132["Technical Data Steward"]
    n119 -->|2| n132
    n133["Data Drift"]
    n106 -->|2| n133
    n106 -->|3| n109
    n134["Data Management Roles"]
    n135["Business Analyst"]
    n134 -->|2| n135
    n136["Data Architect"]
    n134 -->|5| n136
    n137["Data Management Executive"]
    n134 -->|2| n137
    n138["Data Modeler"]
    n134 -->|3| n138
    n139["Data Quality Analyst"]
    n134 -->|5| n139
    n140["Database Administrator"]
    n134 -->|2| n140
    n141["Metadata Specialist"]
    n134 -->|2| n141
    n142["Data Practices"]
    n143["Data Classification"]
    n142 -->|3| n143
    n144["Data Cleansing"]
    n142 -->|5| n144
    n145["Data Integration"]
    n142 -->|7| n145
    n146["Data Lineage"]
    n142 -->|9| n146
    n147["Data Profiling"]
    n142 -->|10| n147
    n142 -->|5| n109
    n148["Data Visualization"]
    n142 -->|7| n148
    n149["Master Data Management"]
    n142 -->|19| n149
    n150["Metadata Management"]
    n142 -->|31| n150
    n151["Reference Data"]
    n142 -->|3| n151
    n152["Data Anonymization"]
    n108 -->|2| n152
    n153["Data Security"]
    n108 -->|13| n153
    n154["GDPR"]
    n108 -->|2| n154
    n155["Informed Consent"]
    n108 -->|2| n155
    n156["PIPEDA"]
    n108 -->|2| n156
    n157["Personally Identifiable Information"]
    n108 -->|6| n157
    n158["Privacy by Design"]
    n108 -->|2| n158
    n159["Critical Data"]
    n109 -->|6| n159
    n160["Data Quality Assessment"]
    n109 -->|5| n160
    n161["Data Quality Business Rules"]
    n109 -->|9| n161
    n109 -->|11| n110
    n162["Data Quality Improvement"]
    n109 -->|5| n162
    n163["Data Quality Management"]
    n109 -->|7| n163
    n164["Data Quality Metrics"]
    n109 -->|8| n164
    n165["Data Quality Monitoring"]
    n109 -->|6| n165
    n166["Data Quality Reporting"]
    n109 -->|5| n166
    n167["Data Quality SLA"]
    n109 -->|5| n167
    n168["Data Quality Strategy"]
    n109 -->|2| n168
    n169["Fitness for Purpose"]
    n109 -->|4| n169
    n170["Accuracy"]
    n110 -->|3| n170
    n171["Completeness"]
    n110 -->|7| n171
    n172["Consistency"]
    n110 -->|3| n172
    n173["Integrity"]
    n110 -->|4| n173
    n174["Reasonability"]
    n110 -->|3| n174
    n175["Redman Dimensions"]
    n110 -->|3| n175
    n176["Timeliness"]
    n110 -->|3| n176
    n177["Uniqueness"]
    n110 -->|5| n177
    n178["Validity"]
    n110 -->|4| n178
    n179["Data Science Ethics"]
    n180["Data Ownership"]
    n179 -->|2| n180
    n181["Data Validity"]
    n179 -->|2| n181
    n182["Model Bias"]
    n179 -->|2| n182
    n183["Data Science Metrics"]
    n184["Model Performance Metrics"]
    n183 -->|2| n184
    n185["Data Science Project Management"]
    n185 -->|59| n2
    n185 -->|50| n35
    n185 -->|89| n105
    n186["Life Cycle Models"]
    n185 -->|65| n186
    n187["Product Management"]
    n185 -->|30| n187
    n188["Project Practices"]
    n185 -->|144| n188
    n189["Teams and Roles"]
    n185 -->|117| n189
    n190["Data Science Roles"]
    n191["Analytic Design Lead"]
    n190 -->|2| n191
    n192["Big Data Platform Architect"]
    n190 -->|2| n192
    n193["Data Analyst"]
    n190 -->|3| n193
    n190 -->|2| n136
    n194["Data Engineer"]
    n190 -->|10| n194
    n195["Data Science Manager"]
    n190 -->|2| n195
    n196["Data Science Project Manager"]
    n190 -->|3| n196
    n197["Data Scientist"]
    n190 -->|19| n197
    n190 -->|4| n129
    n198["Ingestion Architect"]
    n190 -->|2| n198
    n199["Machine Learning Engineer"]
    n190 -->|5| n199
    n190 -->|2| n141
    n190 -->|3| n94
    n190 -->|4| n95
    n200["Project Manager"]
    n190 -->|3| n200
    n201["Data Science Tools"]
    n202["Big Data Cloud Solutions"]
    n201 -->|2| n202
    n203["Data Visualization Tools"]
    n201 -->|6| n203
    n204["Hadoop"]
    n201 -->|2| n204
    n205["In-database Algorithms"]
    n201 -->|2| n205
    n206["MapReduce"]
    n201 -->|2| n206
    n207["Massively Parallel Processing"]
    n201 -->|2| n207
    n208["R"]
    n201 -->|2| n208
    n209["Delivery Lifecycle"]
    n210["SDLC"]
    n209 -->|8| n210
    n211["Delivery Strategies"]
    n211 -->|2| n34
    n212["Documentation Templates"]
    n213["Model Card"]
    n212 -->|2| n213
    n214["DAMA-DMBOK Framework"]
    n113 -->|5| n214
    n215["Knowledge Area"]
    n113 -->|6| n215
    n216["Large Language Model"]
    n10 -->|2| n216
    n217["Prompt Engineering"]
    n10 -->|2| n217
    n218["Vector Store Database"]
    n10 -->|2| n218
    n219["Data Asset Valuation"]
    n114 -->|4| n219
    n220["Data Governance Metrics"]
    n114 -->|11| n220
    n221["Data Governance Strategy"]
    n114 -->|3| n221
    n114 -->|13| n107
    n114 -->|3| n108
    n114 -->|2| n153
    n222["Data Strategy"]
    n114 -->|16| n222
    n223["Issue Management"]
    n114 -->|9| n223
    n224["Policy Enforcement"]
    n114 -->|3| n224
    n225["Readiness Assessment"]
    n114 -->|2| n225
    n226["Regulatory Compliance"]
    n114 -->|16| n226
    n227["Risk Assessment"]
    n114 -->|2| n227
    n228["Business Glossary"]
    n115 -->|9| n228
    n229["Communications Plan"]
    n115 -->|3| n229
    n230["Data Governance Scorecard"]
    n115 -->|3| n230
    n115 -->|5| n222
    n231["Guiding Principles"]
    n115 -->|2| n231
    n232["Implementation Roadmap"]
    n115 -->|6| n232
    n233["Operating Model"]
    n115 -->|5| n233
    n116 -->|8| n124
    n116 -->|3| n125
    n116 -->|2| n126
    n234["Data Stewardship Team"]
    n116 -->|2| n234
    n235["Data Lifecycle"]
    n117 -->|9| n235
    n236["Data Monetization"]
    n117 -->|2| n236
    n237["Data Valuation"]
    n117 -->|6| n237
    n238["Data as an Asset"]
    n117 -->|15| n238
    n239["Data-centric Organization"]
    n117 -->|2| n239
    n240["Information Gap"]
    n117 -->|2| n240
    n241["Hybrid Approaches"]
    n242["Agile-Waterfall Hybrid"]
    n241 -->|2| n242
    n243["Kanban Board"]
    n43 -->|4| n243
    n244["Work In Progress Limit"]
    n43 -->|2| n244
    n245["Life Cycle Concepts"]
    n246["Data Science Life Cycle"]
    n245 -->|9| n246
    n247["Data Science Workflow"]
    n245 -->|3| n247
    n248["Machine Learning Life Cycle"]
    n245 -->|6| n248
    n186 -->|3| n246
    n186 -->|3| n241
    n186 -->|15| n245
    n186 -->|2| n248
    n249["Process Model Phases"]
    n186 -->|41| n249
    n250["Process Models"]
    n186 -->|49| n250
    n251["Supervised Learning"]
    n11 -->|3| n251
    n252["Unsupervised Learning"]
    n11 -->|2| n252
    n253["Continuous Training"]
    n12 -->|3| n253
    n254["Data Monitoring"]
    n12 -->|5| n254
    n255["Model Governance"]
    n12 -->|3| n255
    n256["Model Performance Degradation"]
    n12 -->|3| n256
    n257["Model Performance Monitoring"]
    n12 -->|8| n257
    n258["Management Roles"]
    n258 -->|2| n195
    n259["Maturity"]
    n260["Capability Maturity Model"]
    n259 -->|4| n260
    n261["Data Management Maturity Assessment"]
    n259 -->|18| n261
    n262["Maturity Baseline"]
    n259 -->|3| n262
    n263["Maturity Framework"]
    n259 -->|6| n263
    n264["Maturity Level"]
    n259 -->|4| n264
    n265["Re-assessment"]
    n259 -->|2| n265
    n266["A/B Testing"]
    n14 -->|4| n266
    n267["Cross-Validation"]
    n14 -->|2| n267
    n268["Model Testing"]
    n14 -->|2| n268
    n269["Model Training"]
    n14 -->|3| n269
    n270["Model Validation"]
    n14 -->|5| n270
    n271["Overfitting"]
    n14 -->|2| n271
    n15 -->|2| n133
    n272["Model Deployment"]
    n15 -->|4| n272
    n273["Model Monitoring"]
    n15 -->|3| n273
    n274["Model Retraining"]
    n15 -->|2| n274
    n275["Model Versioning"]
    n15 -->|2| n275
    n276["Black Box Model"]
    n16 -->|2| n276
    n277["Centralized Operating Model"]
    n118 -->|7| n277
    n278["Decentralized Operating Model"]
    n118 -->|5| n278
    n279["Federated Operating Model"]
    n118 -->|5| n279
    n280["Hybrid Operating Model"]
    n118 -->|3| n280
    n281["Network Operating Model"]
    n118 -->|4| n281
    n118 -->|7| n233
    n282["Organizational Change"]
    n283["Change Agent"]
    n282 -->|8| n283
    n284["Change Resistance"]
    n282 -->|20| n284
    n282 -->|11| n229
    n285["Organizational Change Management"]
    n282 -->|24| n285
    n286["Organizational Culture"]
    n282 -->|30| n286
    n287["Stakeholder Analysis"]
    n282 -->|7| n287
    n282 -->|6| n77
    n288["Process Maturity"]
    n289["Ad Hoc Process"]
    n288 -->|2| n289
    n290["Acquire and Ingest Data"]
    n249 -->|2| n290
    n291["Analyze"]
    n249 -->|2| n291
    n292["Business Understanding"]
    n249 -->|17| n292
    n293["Choose Data Sources"]
    n249 -->|2| n293
    n294["Configure and Build"]
    n249 -->|2| n294
    n295["Data Engineering"]
    n249 -->|2| n295
    n296["Data Ingestion"]
    n249 -->|2| n296
    n297["Data Preparation"]
    n249 -->|16| n297
    n298["Data Splitting"]
    n249 -->|2| n298
    n299["Data Understanding"]
    n249 -->|13| n299
    n300["Data Wrangling"]
    n249 -->|2| n300
    n301["Define Big Data Strategy"]
    n249 -->|2| n301
    n302["Deploy"]
    n249 -->|2| n302
    n303["Deploy and Monitor"]
    n249 -->|2| n303
    n304["Deployment"]
    n249 -->|16| n304
    n305["Design"]
    n249 -->|2| n305
    n306["Develop Data Science Hypotheses"]
    n249 -->|2| n306
    n307["Development Phase"]
    n249 -->|2| n307
    n308["Evaluation"]
    n249 -->|12| n308
    n309["Exploration and Validation"]
    n249 -->|2| n309
    n310["Explore"]
    n249 -->|3| n310
    n311["Explore Data Using Models"]
    n249 -->|3| n311
    n312["Integrate and Align Data"]
    n249 -->|3| n312
    n313["Interpret"]
    n249 -->|3| n313
    n249 -->|2| n272
    n249 -->|2| n13
    n314["Model Engineering"]
    n249 -->|2| n314
    n249 -->|2| n14
    n315["Model Operationalization"]
    n249 -->|2| n315
    n316["Model Packaging"]
    n249 -->|2| n316
    n317["Model Serving"]
    n249 -->|2| n317
    n249 -->|2| n268
    n249 -->|2| n269
    n318["Modeling"]
    n249 -->|16| n318
    n319["Obtain"]
    n249 -->|4| n319
    n320["Operate and Optimize"]
    n249 -->|2| n320
    n321["Problem Definition"]
    n249 -->|3| n321
    n322["Research Phase"]
    n249 -->|2| n322
    n323["Scrub"]
    n249 -->|2| n323
    n324["AI Life Cycle"]
    n250 -->|2| n324
    n325["ASUM-DM"]
    n250 -->|4| n325
    n326["CPMAI"]
    n250 -->|3| n326
    n327["CRISP-DM"]
    n250 -->|33| n327
    n328["CRISP-ML(Q)"]
    n250 -->|3| n328
    n250 -->|2| n246
    n329["Data Science Process"]
    n250 -->|2| n329
    n330["Domino Data Science Life Cycle"]
    n250 -->|6| n330
    n331["Knowledge Discovery in Data Science (KDDS)"]
    n250 -->|2| n331
    n332["Knowledge Discovery in Databases (KDD)"]
    n250 -->|8| n332
    n333["OSEMN"]
    n250 -->|6| n333
    n334["SEMMA"]
    n250 -->|11| n334
    n335["Team Data Science Process (TDSP)"]
    n250 -->|11| n335
    n336["Waterfall"]
    n250 -->|10| n336
    n187 -->|2| n47
    n337["Product Management Artifacts"]
    n187 -->|2| n337
    n338["Product Management Practices"]
    n187 -->|7| n338
    n339["Product Management Roles"]
    n187 -->|3| n339
    n340["Success Metrics"]
    n187 -->|15| n340
    n341["Product Roadmap"]
    n337 -->|2| n341
    n342["Backlog Management"]
    n338 -->|2| n342
    n343["Product Life Cycle Management"]
    n338 -->|2| n343
    n338 -->|4| n341
    n344["Value Proposition"]
    n338 -->|2| n344
    n339 -->|5| n1
    n345["AI Product Owner"]
    n339 -->|2| n345
    n346["Analytics Product Manager"]
    n339 -->|3| n346
    n347["Data Product Manager"]
    n339 -->|4| n347
    n348["Data Product Owner"]
    n339 -->|3| n348
    n349["Data Science Product Manager"]
    n339 -->|7| n349
    n350["Professional Fields"]
    n351["Software Engineering"]
    n350 -->|2| n351
    n352["Project Deliverables"]
    n353["Project Charter"]
    n352 -->|2| n353
    n354["Project Governance"]
    n355["Business Case"]
    n354 -->|10| n355
    n356["Continuous Improvement"]
    n354 -->|4| n356
    n357["Executive Briefing"]
    n354 -->|3| n357
    n358["Project Management Office"]
    n354 -->|3| n358
    n359["Project Management Stream"]
    n354 -->|2| n359
    n360["Risk Management"]
    n354 -->|27| n360
    n361["Project Management Certifications"]
    n362["PRINCE2"]
    n361 -->|2| n362
    n363["Project Management Professional (PMP)"]
    n361 -->|2| n363
    n364["Project Management Practices"]
    n364 -->|3| n360
    n365["Stakeholder Management"]
    n364 -->|4| n365
    n366["Project Management Roles"]
    n366 -->|3| n196
    n367["Project Metrics"]
    n368["Key Performance Indicators (KPIs)"]
    n367 -->|2| n368
    n369["Project Outcomes"]
    n370["Data Science Project Failure"]
    n369 -->|3| n370
    n371["Project Planning"]
    n372["Benchmarking"]
    n371 -->|2| n372
    n373["Capability Roadmap"]
    n371 -->|2| n373
    n374["Data Science Project Roadmap"]
    n371 -->|3| n374
    n375["Feasibility Assessment"]
    n371 -->|2| n375
    n376["Gap Analysis"]
    n371 -->|4| n376
    n371 -->|13| n232
    n377["Machine Learning Canvas"]
    n371 -->|3| n377
    n378["Pilot"]
    n371 -->|4| n378
    n379["Prototype"]
    n371 -->|2| n379
    n371 -->|3| n225
    n380["Strategy Alignment"]
    n371 -->|2| n380
    n381["Target State"]
    n371 -->|3| n381
    n382["Analysis Techniques"]
    n188 -->|2| n382
    n188 -->|25| n78
    n188 -->|6| n106
    n188 -->|50| n142
    n383["Data Science Documentation"]
    n188 -->|3| n383
    n188 -->|5| n179
    n188 -->|2| n183
    n188 -->|8| n201
    n188 -->|8| n209
    n188 -->|2| n211
    n384["Documentation"]
    n188 -->|2| n384
    n188 -->|2| n212
    n188 -->|19| n259
    n188 -->|2| n15
    n188 -->|4| n288
    n188 -->|4| n352
    n188 -->|42| n354
    n188 -->|6| n364
    n188 -->|4| n367
    n188 -->|3| n369
    n188 -->|28| n371
    n385["Project Risk"]
    n188 -->|6| n385
    n386["Project Risk Management"]
    n188 -->|2| n386
    n387["Project Types"]
    n188 -->|3| n387
    n388["Quality Assurance"]
    n188 -->|4| n388
    n389["Quality Techniques"]
    n188 -->|11| n389
    n390["Reproducibility"]
    n188 -->|3| n390
    n391["Team Coordination"]
    n188 -->|2| n391
    n392["Team Practices"]
    n188 -->|2| n392
    n393["Deployment Gap"]
    n385 -->|2| n393
    n394["Project Roles"]
    n394 -->|2| n196
    n388 -->|2| n226
    n395["Control Chart"]
    n389 -->|2| n395
    n396["Corrective Actions"]
    n389 -->|5| n396
    n397["Preventive Actions"]
    n389 -->|5| n397
    n398["Root Cause Analysis"]
    n389 -->|7| n398
    n399["Statistical Process Control"]
    n389 -->|3| n399
    n17 -->|4| n3
    n400["AI Governance Framework"]
    n17 -->|2| n400
    n401["Algorithmic Transparency"]
    n17 -->|3| n401
    n402["Explainable AI"]
    n17 -->|5| n402
    n17 -->|6| n182
    n403["Increment"]
    n44 -->|2| n403
    n44 -->|3| n25
    n404["Sprint Backlog"]
    n44 -->|2| n404
    n405["Daily Scrum"]
    n45 -->|2| n405
    n406["Sprint"]
    n45 -->|5| n406
    n407["Sprint Planning"]
    n45 -->|3| n407
    n408["Sprint Retrospective"]
    n45 -->|4| n408
    n409["Sprint Review"]
    n45 -->|4| n409
    n410["Scrum Roles"]
    n411["Development Team"]
    n410 -->|2| n411
    n410 -->|5| n95
    n412["Scrum Master"]
    n410 -->|4| n412
    n340 -->|3| n183
    n340 -->|8| n368
    n413["Return on Investment"]
    n340 -->|3| n413
    n414["Ad Hoc Data Science"]
    n46 -->|2| n414
    n415["Team Structure"]
    n416["Center of Excellence"]
    n415 -->|4| n416
    n417["Centralized Data Science Consultants"]
    n415 -->|2| n417
    n418["Centralized Data Science Team"]
    n415 -->|3| n418
    n419["Data Management Organization"]
    n415 -->|11| n419
    n420["Decentralized Data Science Team"]
    n415 -->|3| n420
    n421["Global Organization"]
    n415 -->|2| n421
    n189 -->|4| n18
    n189 -->|13| n59
    n189 -->|17| n63
    n189 -->|7| n72
    n189 -->|2| n93
    n189 -->|42| n119
    n189 -->|11| n134
    n189 -->|24| n190
    n422["Data Science Team"]
    n189 -->|2| n422
    n189 -->|2| n258
    n189 -->|10| n118
    n189 -->|47| n282
    n189 -->|6| n339
    n189 -->|4| n350
    n189 -->|2| n361
    n189 -->|3| n366
    n189 -->|2| n394
    n189 -->|6| n410
    n189 -->|16| n415
    n1 -.->|produces| n32
    n325 -.->|extends| n327
    n325 -.->|has phase| n291
    n325 -.->|has phase| n294
    n325 -.->|has phase| n302
    n325 -.->|has phase| n305
    n325 -.->|has phase| n320
    n325 -.->|uses| n359
    n289 -.->|alternative to| n246
    n37 -.->|uses| n34
    n291 -.->|precedes| n305
    n342 -.->|uses| n33
    n228 -.->|part of| n150
    n292 -.->|precedes| n299
    n292 -.->|uses| n377
    n326 -.->|complements| n36
    n326 -.->|extends| n327
    n326 -.->|has phase| n292
    n326 -.->|has phase| n297
    n326 -.->|has phase| n299
    n326 -.->|has phase| n13
    n326 -.->|has phase| n14
    n326 -.->|has phase| n315
    n327 -.->|alternative to| n334
    n327 -.->|compares with| n336
    n327 -.->|has phase| n292
    n327 -.->|has phase| n297
    n327 -.->|has phase| n299
    n327 -.->|has phase| n304
    n327 -.->|has phase| n308
    n327 -.->|has phase| n318
    n327 -.->|uses| n27
    n327 -.->|uses| n28
    n327 -.->|uses| n29
    n328 -.->|applies to| n248
    n87 -.->|part of| n89
    n417 -.->|alternative to| n420
    n66 -.->|precedes| n65
    n121 -.->|owns| n222
    n229 -.->|enables| n77
    n294 -.->|precedes| n302
    n193 -.->|compares with| n197
    n219 -.->|measures| n238
    n27 -.->|alternative to| n29
    n27 -.->|has phase| n92
    n27 -.->|performed by| n94
    n27 -.->|performed by| n95
    n27 -.->|uses| n87
    n27 -.->|uses| n91
    n295 -.->|has phase| n296
    n295 -.->|has phase| n298
    n295 -.->|has phase| n300
    n295 -.->|has phase| n309
    n295 -.->|precedes| n314
    n105 -.->|defines| n111
    n105 -.->|governs| n99
    n124 -.->|governs| n107
    n124 -.->|governs| n111
    n220 -.->|measures| n360
    n261 -.->|aligns with| n222
    n261 -.->|uses| n260
    n297 -.->|precedes| n318
    n347 -.->|compares with| n348
    n167 -.->|defines| n164
    n423["Software Engineer"]
    n197 -.->|compares with| n423
    n153 -.->|protects| n108
    n128 -.->|owns| n228
    n128 -.->|performs| n112
    n299 -.->|precedes| n297
    n302 -.->|precedes| n320
    n393 -.->|causes| n370
    n305 -.->|precedes| n294
    n308 -.->|precedes| n304
    n402 -.->|applies to| n276
    n375 -.->|part of| n292
    n376 -.->|produces| n232
    n204 -.->|uses| n206
    n28 -.->|alternative to| n29
    n28 -.->|uses| n243
    n28 -.->|uses| n244
    n215 -.->|includes| n109
    n215 -.->|includes| n150
    n332 -.->|compares with| n336
    n248 -.->|has phase| n272
    n12 -.->|uses| n253
    n12 -.->|uses| n254
    n12 -.->|uses| n257
    n150 -.->|prevents| n81
    n150 -.->|records| n146
    n272 -.->|has phase| n257
    n272 -.->|has phase| n317
    n314 -.->|has phase| n14
    n314 -.->|has phase| n316
    n314 -.->|has phase| n268
    n314 -.->|has phase| n269
    n314 -.->|precedes| n272
    n255 -.->|part of| n12
    n257 -.->|applies to| n256
    n257 -.->|causes| n269
    n318 -.->|precedes| n308
    n333 -.->|compares with| n327
    n333 -.->|has phase| n310
    n333 -.->|has phase| n313
    n333 -.->|has phase| n318
    n333 -.->|has phase| n319
    n333 -.->|has phase| n323
    n319 -.->|precedes| n323
    n285 -.->|prevents| n284
    n424["People Management"]
    n424 -.->|performed by| n195
    n224 -.->|governs| n111
    n95 -.->|produces| n25
    n322 -.->|precedes| n307
    n334 -.->|alternative to| n327
    n334 -.->|compares with| n327
    n334 -.->|compares with| n332
    n334 -.->|compares with| n336
    n29 -.->|has phase| n406
    n29 -.->|performed by| n411
    n29 -.->|performed by| n95
    n29 -.->|performed by| n412
    n29 -.->|uses| n25
    n29 -.->|uses| n406
    n406 -.->|has phase| n405
    n406 -.->|has phase| n407
    n406 -.->|has phase| n408
    n406 -.->|has phase| n409
    n406 -.->|produces| n403
    n407 -.->|produces| n404
    n409 -.->|precedes| n408
    n335 -.->|compares with| n327
    n335 -.->|has phase| n292
    n335 -.->|has phase| n304
    n335 -.->|produces| n353
    n335 -.->|uses| n327
    n335 -.->|uses| n29
    n34 -.->|alternative to| n31
```

## Árbol taxonómico (is-a)

- Data Science Project Management
  - Project Practices
    - Data Practices
      - Metadata Management
      - Master Data Management
      - Data Profiling
      - Data Lineage
      - Data Integration
      - Data Visualization
      - Data Cleansing
      - Data Quality
        - Data Quality Dimensions
          - Completeness
          - Uniqueness
          - Integrity
          - Validity
          - Accuracy
          - Consistency
          - Reasonability
          - Redman Dimensions
          - Timeliness
        - Data Quality Business Rules
        - Data Quality Metrics
        - Data Quality Management
        - Critical Data
        - Data Quality Monitoring
        - Data Quality Assessment
        - Data Quality Improvement
        - Data Quality Reporting
        - Data Quality SLA
        - Fitness for Purpose
        - Data Quality Strategy
      - Data Classification
      - Reference Data
    - Project Governance
      - Risk Management
      - Business Case
      - Continuous Improvement
      - Executive Briefing
      - Project Management Office
      - Project Management Stream
    - Project Planning
      - Implementation Roadmap
      - Gap Analysis
      - Pilot
      - Data Science Project Roadmap
      - Machine Learning Canvas
      - Readiness Assessment
      - Target State
      - Benchmarking
      - Capability Roadmap
      - Feasibility Assessment
      - Prototype
      - Strategy Alignment
    - Data Architecture
      - Data Warehouse
      - Data Lake
      - Enterprise Architecture
      - Data Modeling
      - Data Swamp
      - ELT
      - ETL
      - Internet of Things
    - Maturity
      - Data Management Maturity Assessment
      - Maturity Framework
      - Capability Maturity Model
      - Maturity Level
      - Maturity Baseline
      - Re-assessment
    - Quality Techniques
      - Root Cause Analysis
      - Corrective Actions
      - Preventive Actions
      - Statistical Process Control
      - Control Chart
    - Data Science Tools
      - Data Visualization Tools
      - Big Data Cloud Solutions
      - Hadoop
      - In-database Algorithms
      - MapReduce
      - Massively Parallel Processing
      - R
    - Delivery Lifecycle
      - SDLC
    - Data Management
      - Data Quality ↩ (ya visto)
      - Data Drift
    - Project Management Practices
      - Stakeholder Management
      - Risk Management ↩ (ya visto)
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
    - Quality Assurance
      - Regulatory Compliance
    - Data Science Documentation
    - Project Outcomes
      - Data Science Project Failure
    - Project Types
    - Reproducibility
    - Analysis Techniques
    - Data Science Metrics
      - Model Performance Metrics
    - Delivery Strategies
      - Vertical Slicing
    - Documentation
    - Documentation Templates
      - Model Card
    - Model Operations
      - Model Deployment
      - Model Monitoring
      - Data Drift ↩ (ya visto)
      - Model Retraining
      - Model Versioning
    - Project Risk Management
    - Team Coordination
    - Team Practices
  - Teams and Roles
    - Organizational Change
      - Organizational Culture
      - Organizational Change Management
      - Change Resistance
      - Communications Plan
      - Change Agent
      - Stakeholder Analysis
      - Stakeholder Engagement
    - Data Governance Roles
      - Data Steward
      - Chief Data Officer (CDO)
      - Executive Sponsor
      - Domain Expert
      - Data Owner
      - Business Data Steward
      - Data Governance Council
      - Chief Information Officer
      - Coordinating Data Steward
      - Data Governance Office
      - Data Governance Steering Committee
      - Executive Data Steward
      - Technical Data Steward
    - Data Science Roles
      - Data Scientist
      - Data Engineer
      - Machine Learning Engineer
      - Domain Expert ↩ (ya visto)
      - Product Owner
      - Data Analyst
      - Data Science Project Manager
      - Process Expert
      - Project Manager
      - Analytic Design Lead
      - Big Data Platform Architect
      - Data Architect
      - Data Science Manager
      - Ingestion Architect
      - Metadata Specialist
    - Change Practices
      - Change Vision
      - Change Communication
      - Guiding Coalition
      - Dissatisfaction with Status Quo
      - Sense of Urgency
      - Anchoring Change
      - Complacency
      - Short-Term Wins
    - Team Structure
      - Data Management Organization
      - Center of Excellence
      - Centralized Data Science Team
      - Decentralized Data Science Team
      - Centralized Data Science Consultants
      - Global Organization
    - Change Models
      - Kotter Eight Stage Process
      - Kotter Eight Errors
      - Diffusion of Innovations
    - Data Management Roles
      - Data Architect ↩ (ya visto)
      - Data Quality Analyst
      - Data Modeler
      - Business Analyst
      - Data Management Executive
      - Database Administrator
      - Metadata Specialist ↩ (ya visto)
    - Operating Models
      - Centralized Operating Model
      - Operating Model
      - Decentralized Operating Model
      - Federated Operating Model
      - Network Operating Model
      - Hybrid Operating Model
    - Critical Success Factors
      - Executive Sponsorship
      - Leadership Alignment
      - Stakeholder Engagement ↩ (ya visto)
      - Evolution Not Revolution
      - Orientation and Training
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
    - Adoption
      - Early Adopters
      - Early Majority
      - Observability
      - Relative Advantage
      - Tipping Point
    - Professional Fields
      - Software Engineering
    - Project Management Roles
      - Data Science Project Manager ↩ (ya visto)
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
  - Data Governance
    - Governance Activities
      - Data Strategy
      - Regulatory Compliance ↩ (ya visto)
      - Data Policy
      - Data Governance Metrics
      - Issue Management
      - Data Asset Valuation
      - Data Governance Strategy
      - Data Privacy
        - Data Security
        - Personally Identifiable Information
        - Data Anonymization
        - GDPR
        - Informed Consent
        - PIPEDA
        - Privacy by Design
      - Policy Enforcement
      - Data Security ↩ (ya visto)
      - Readiness Assessment ↩ (ya visto)
      - Risk Assessment
    - Data Quality ↩ (ya visto)
    - Data Standards
    - Data Privacy ↩ (ya visto)
    - Governance Concepts
      - Data as an Asset
      - Data Lifecycle
      - Data Valuation
      - Data Monetization
      - Data-centric Organization
      - Information Gap
    - Governance Artifacts
      - Business Glossary
      - Implementation Roadmap ↩ (ya visto)
      - Data Strategy ↩ (ya visto)
      - Operating Model ↩ (ya visto)
      - Communications Plan ↩ (ya visto)
      - Data Governance Scorecard
      - Guiding Principles
    - Data Stewardship
    - Data Management ↩ (ya visto)
    - Data Ethics
      - Data Handling Ethics
      - Justice
      - Social Responsibility
      - Beneficence
      - Code of Ethics
      - Ethical Data Culture
      - Ethics Training
      - Respect for Persons
    - Data Quality Dimensions ↩ (ya visto)
    - Data Policy ↩ (ya visto)
    - Governance Bodies
      - Data Governance Council ↩ (ya visto)
      - Data Governance Office ↩ (ya visto)
      - Data Governance Steering Committee ↩ (ya visto)
      - Data Stewardship Team
    - Frameworks
      - Knowledge Area
      - DAMA-DMBOK Framework
    - Operating Models ↩ (ya visto)
  - Life Cycle Models
    - Process Models
      - CRISP-DM
      - SEMMA
      - Team Data Science Process (TDSP)
      - Waterfall
      - Knowledge Discovery in Databases (KDD)
      - Domino Data Science Life Cycle
      - OSEMN
      - ASUM-DM
      - CPMAI
      - CRISP-ML(Q)
      - AI Life Cycle
      - Data Science Life Cycle
      - Data Science Process
      - Knowledge Discovery in Data Science (KDDS)
    - Process Model Phases
      - Business Understanding
      - Data Preparation
      - Deployment
      - Modeling
      - Data Understanding
      - Evaluation
      - Obtain
      - Explore
      - Explore Data Using Models
      - Integrate and Align Data
      - Interpret
      - Problem Definition
      - Acquire and Ingest Data
      - Analyze
      - Choose Data Sources
      - Configure and Build
      - Data Engineering
      - Data Ingestion
      - Data Splitting
      - Data Wrangling
      - Define Big Data Strategy
      - Deploy
      - Deploy and Monitor
      - Design
      - Develop Data Science Hypotheses
      - Development Phase
      - Exploration and Validation
      - Model Deployment ↩ (ya visto)
      - Model Development
      - Model Engineering
      - Model Evaluation
        - Model Validation
        - A/B Testing
        - Model Training
        - Cross-Validation
        - Model Testing
        - Overfitting
      - Model Operationalization
      - Model Packaging
      - Model Serving
      - Model Testing ↩ (ya visto)
      - Model Training ↩ (ya visto)
      - Operate and Optimize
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
  - AI and ML Project Management
    - Responsible AI
      - Model Bias ↩ (ya visto)
      - Explainable AI
      - AI Ethics
      - Algorithmic Transparency
      - AI Governance Framework
    - Analytics Types
      - Business Intelligence
      - Predictive Analytics
      - Prescriptive Analytics
      - Descriptive Analytics
    - Machine Learning Operations (MLOps)
      - Model Performance Monitoring
      - Data Monitoring
      - Continuous Training
      - Model Governance
      - Model Performance Degradation
    - Big Data
    - Data Science
    - Model Evaluation ↩ (ya visto)
    - Model Operations ↩ (ya visto)
    - Analytics Techniques
      - Clustering
      - Data Mashups
      - Sentiment Analysis
    - Machine Learning
      - Supervised Learning
      - Unsupervised Learning
    - Generative AI Techniques
      - Large Language Model
      - Prompt Engineering
      - Vector Store Database
    - AI Ethics ↩ (ya visto)
    - AI Roles
      - AI Product Manager ↩ (ya visto)
    - Big Data Characteristics
      - Variety
      - Velocity
      - Volume
    - Generative AI Project Management
    - Model Development ↩ (ya visto)
    - Model Types
      - Black Box Model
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
    - Agile Artifacts
      - Product Backlog
    - Data Driven Scrum Artifacts
      - Backlog Item
      - Task Board
    - Scrum Artifacts
      - Product Backlog ↩ (ya visto)
      - Increment
      - Sprint Backlog
    - Agile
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
  - Product Management
    - Success Metrics
      - Key Performance Indicators (KPIs) ↩ (ya visto)
      - Data Science Metrics ↩ (ya visto)
      - Return on Investment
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

- CRISP-DM —has phase→ Business Understanding  (w=11)
- CRISP-DM —has phase→ Data Preparation  (w=11)
- CRISP-DM —has phase→ Deployment  (w=11)
- Data Driven Scrum —alternative to→ Scrum  (w=11)
- CRISP-DM —has phase→ Evaluation  (w=10)
- CRISP-DM —has phase→ Data Understanding  (w=9)
- CRISP-DM —has phase→ Modeling  (w=9)
- Business Understanding —precedes→ Data Understanding  (w=5)
- Data Understanding —precedes→ Data Preparation  (w=5)
- Evaluation —precedes→ Deployment  (w=5)
- Data Preparation —precedes→ Modeling  (w=4)
- Modeling —precedes→ Evaluation  (w=4)
- OSEMN —has phase→ Obtain  (w=4)
- SEMMA —compares with→ CRISP-DM  (w=4)
- Scrum —uses→ Product Backlog  (w=4)
- ASUM-DM —extends→ CRISP-DM  (w=3)
- CPMAI —extends→ CRISP-DM  (w=3)
- CRISP-DM —compares with→ Waterfall  (w=3)
- CRISP-ML(Q) —applies to→ Machine Learning Life Cycle  (w=3)
- Chief Data Officer (CDO) —owns→ Data Strategy  (w=3)
- Kanban —alternative to→ Scrum  (w=3)
- Machine Learning Operations (MLOps) —uses→ Continuous Training  (w=3)
- Machine Learning Operations (MLOps) —uses→ Data Monitoring  (w=3)
- Metadata Management —prevents→ Data Swamp  (w=3)
- OSEMN —has phase→ Interpret  (w=3)
- SEMMA —alternative to→ CRISP-DM  (w=3)
- Scrum —performed by→ Product Owner  (w=3)
- Scrum —performed by→ Scrum Master  (w=3)
- Sprint —has phase→ Sprint Retrospective  (w=3)
- Sprint —has phase→ Sprint Review  (w=3)
- AI Product Manager —produces→ Minimum Viable Product (MVP)  (w=2)
- ASUM-DM —has phase→ Analyze  (w=2)
- ASUM-DM —has phase→ Configure and Build  (w=2)
- ASUM-DM —has phase→ Deploy  (w=2)
- ASUM-DM —has phase→ Design  (w=2)
- ASUM-DM —has phase→ Operate and Optimize  (w=2)
- ASUM-DM —uses→ Project Management Stream  (w=2)
- Ad Hoc Process —alternative to→ Data Science Life Cycle  (w=2)
- Agile Data Science —uses→ Vertical Slicing  (w=2)
- Analyze —precedes→ Design  (w=2)
- Backlog Management —uses→ User Story  (w=2)
- Business Glossary —part of→ Metadata Management  (w=2)
- Business Understanding —uses→ Machine Learning Canvas  (w=2)
- CPMAI —complements→ Agile  (w=2)
- CPMAI —has phase→ Business Understanding  (w=2)
- CPMAI —has phase→ Data Preparation  (w=2)
- CPMAI —has phase→ Data Understanding  (w=2)
- CPMAI —has phase→ Model Development  (w=2)
- CPMAI —has phase→ Model Evaluation  (w=2)
- CPMAI —has phase→ Model Operationalization  (w=2)
- CRISP-DM —alternative to→ SEMMA  (w=2)
- CRISP-DM —uses→ Data Driven Scrum  (w=2)
- CRISP-DM —uses→ Kanban  (w=2)
- CRISP-DM —uses→ Scrum  (w=2)
- Capability-Based Iteration —part of→ Product Increment  (w=2)
- Centralized Data Science Consultants —alternative to→ Decentralized Data Science Team  (w=2)
- Change Vision —precedes→ Change Communication  (w=2)
- Communications Plan —enables→ Stakeholder Engagement  (w=2)
- Configure and Build —precedes→ Deploy  (w=2)
- Data Analyst —compares with→ Data Scientist  (w=2)
- Data Asset Valuation —measures→ Data as an Asset  (w=2)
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
- Data Governance —defines→ Data Standards  (w=2)
- Data Governance —governs→ Data Handling Ethics  (w=2)
- Data Governance Council —governs→ Data Policy  (w=2)
- Data Governance Council —governs→ Data Standards  (w=2)
- Data Governance Metrics —measures→ Risk Management  (w=2)
- Data Management Maturity Assessment —aligns with→ Data Strategy  (w=2)
- Data Management Maturity Assessment —uses→ Capability Maturity Model  (w=2)
- Data Product Manager —compares with→ Data Product Owner  (w=2)
- Data Quality SLA —defines→ Data Quality Metrics  (w=2)
- Data Scientist —compares with→ Software Engineer  (w=2)
- Data Security —protects→ Data Privacy  (w=2)
- Data Steward —owns→ Business Glossary  (w=2)
- Data Steward —performs→ Data Stewardship  (w=2)
- Deploy —precedes→ Operate and Optimize  (w=2)
- Deployment Gap —causes→ Data Science Project Failure  (w=2)
- Design —precedes→ Configure and Build  (w=2)
- Explainable AI —applies to→ Black Box Model  (w=2)
- Feasibility Assessment —part of→ Business Understanding  (w=2)
- Gap Analysis —produces→ Implementation Roadmap  (w=2)
- Hadoop —uses→ MapReduce  (w=2)
- Kanban —uses→ Kanban Board  (w=2)
- Kanban —uses→ Work In Progress Limit  (w=2)
- Knowledge Area —includes→ Data Quality  (w=2)
- Knowledge Area —includes→ Metadata Management  (w=2)
- Knowledge Discovery in Databases (KDD) —compares with→ Waterfall  (w=2)
- Machine Learning Life Cycle —has phase→ Model Deployment  (w=2)
- Machine Learning Operations (MLOps) —uses→ Model Performance Monitoring  (w=2)
- Metadata Management —records→ Data Lineage  (w=2)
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
- Organizational Change Management —prevents→ Change Resistance  (w=2)
- People Management —performed by→ Data Science Manager  (w=2)
- Policy Enforcement —governs→ Data Standards  (w=2)
- Product Owner —produces→ Product Backlog  (w=2)
- Research Phase —precedes→ Development Phase  (w=2)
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
