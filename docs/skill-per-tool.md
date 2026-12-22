# De beleidskompas-agent in je eigen AI-tool

Opgezocht op 22 december 2026. Deze menu's en limieten veranderen vaak. De pakketten zijn getest op een computer met Node en Python, **niet in de tools hieronder**.

| Tool | Bestand | Zo voeg je het toe | Wat je kunt verwachten |
|---|---|---|---|
| **Claude** | `beleidskompas-agent-map.zip` | Bij de instellingen voor skills uploaden | Het bouwprogramma is getest in een Claude-omgeving en maakt alle Word-documenten. |
| **Microsoft 365 Copilot** | `beleidskompas-agent.zip` | Agent Builder: maak een agent, tabblad **Configure** › **Skills** › **Add** › upload de zip | JavaScript en Python zijn toegestaan en Office-hulpmiddelen zijn aanwezig, dus Word maken lukt waarschijnlijk. Scripts hebben geen internet; zet zoeken op internet in de agent zelf aan als dat mag. |
| **Gemini** | `beleidskompas-agent.zip` | Pagina **Skills** › **Create** › **Upload** (18 jaar of ouder) | Scripts mogen mee, maar zonder internet. Of Node er draait, staat niet in de uitleg van Google. Anders krijg je alleen het werkbestand. |
| **ChatGPT** | `beleidskompas-agent-map.zip` | **Plugins** › **Skills** › **Create** › **Upload from your computer** | Bevestigd voor Business, Enterprise, Healthcare en Edu; op Enterprise en Edu moet de beheerder het aanzetten. Over Plus en Pro spreken bronnen elkaar tegen. Of scripts draaien, is niet zeker. |
| **Mistral (Vibe, voorheen Le Chat)** | uitgepakte `beleidskompas-agent-map.zip` | **Context** › **Skills** › **New Skill**: plak de tekst van `SKILL.md` en voeg de mappen `scripts` en `references` toe | Een zip uploaden staat niet in de uitleg. Code draaien kan op betaalde versies, met Python en TypeScript. Reken op het werkbestand. |
| **Andere tools, of een versie zonder skills** | `beleidskompas-agent-opdracht.md` | Upload dit bestand met je stukken in een gewoon gesprek en schrijf: "Voer de opdracht in dit bestand uit" | Je krijgt een werkbestand, zonder automatische controle. Kijk herkomst en bronnen extra goed na. |

## Alleen een werkbestand gekregen?

Open `werkbestand.json` in de werkbank via **Open bestaand dossier** en kies **Opslaan als Word**. Dan maakt de werkbank zelf alle documenten.

## Let op

- Je stukken gaan naar de tool die je kiest. Gebruik alleen een tool die je organisatie heeft goedgekeurd.
- Kan de tool niet op internet zoeken, dan komen er geen bronnen in het dossier. De agent mag ze niet uit zijn geheugen noemen.
- Hoe goed het resultaat is, verschilt per tool en model. Probeer eerst een openbare motie.

## Bronnen

- Microsoft: [skills toevoegen in Agent Builder](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/agent-builder-add-skills) (maximaal 8 skills per agent, zip tot 50 MB, instructie onder 20.000 tekens) en [bestanden en scripts](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/declarative-agent-skills)
- Google: [skills overzetten naar Gemini](https://support.google.com/gemini/answer/18977944?hl=en) (tot 100 MB en 100 bestanden) en [skills beheren](https://support.google.com/gemini/answer/17094296)
- OpenAI: [Skills in ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt) (deze pagina kon ik niet openen; de stappen komen uit [Firecrawl](https://www.firecrawl.dev/blog/chatgpt-skills) en [Hands-on AI](https://handsonai.info/platforms/openai/skills/)) en [eisen aan de zip in de API](https://developers.openai.com/api/docs/guides/tools-skills)
- Mistral: [Skills in Vibe](https://docs.mistral.ai/llms/vibe/work/web/skills/llms.txt) en [Code Interpreter](https://docs.mistral.ai/llms/vibe/work/web/code-interpreter/llms.txt)
- Open standaard: [agentskills.io](https://agentskills.io/specification)
