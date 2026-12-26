// Drafts only. The owner decides which ideas become tasks.
const ideas = {
  web: [
    ["Sketch a Peninsula restaurant site", "Draw a phone layout for a fictional Newport News lunch spot. Put today’s special, hours and directions above the menu."],
    ["Write a five-question project brief", "Ask about the audience, the first action visitors should take, essential pages, available photos and the target launch window."],
    ["Check the inquiry form with a keyboard", "Use a test project inquiry. Tab through every field and check the required fields without sending a request. Make sure any error tells the visitor where to go next."],
    ["Draft a one-page website proposal", "Use a fictional Hampton Roads shop. Separate the initial build, client-supplied materials and optional maintenance. Leave prices open for review."],
    ["Design a weekend market promo card", "Mock up a 757 vendor’s Saturday offer. Give the location and pickup window enough space to read at a glance."],
    ["Build a photo handoff checklist", "List the logo, storefront, product and team images a client might provide. Include permission to publish and a short description for each image."],
    ["Time the services page on mobile", "Load the studio services page with a throttled connection. Record when the form becomes usable and identify the largest file blocking it."],
    ["Draft a launch-day checklist", "Include phone and map links, form delivery, mobile navigation and written client approval. Give each check a clear pass condition."],
    ["Write a caption for a promo card", "Turn the key details on a sample graphic into a short caption someone can use without seeing the image. Include the offer and how to claim it."],
    ["Plan a site handoff for a shop owner", "Write the steps for changing holiday hours, replacing a photo and requesting help. Mark which changes need support from the studio."]
  ],
  directory: [
    ["Try a neighborhood search", "Look for an everyday service in a Newport News neighborhood on /directory. Note the search phrase and whether the results make sense."],
    ["Draft a listing correction guide", "Explain how an owner can identify their listing, describe an error and provide a public source for the correction. Keep personal details out of public comments."],
    ["Check the no-results message", "Search for an unlikely phrase on /directory. Look for a way to clear the search, broaden the area or suggest a missing business."],
    ["Write a creator bio example", "Draft a two-sentence profile for a fictional 757 photographer. Include their specialty, service area and one portfolio link placeholder."],
    ["Map gaps in local categories", "Compare the service categories available in Newport News and Hampton. Pick one underserved category for the next research pass."],
    ["Check how sponsored spots are labeled", "Compare a sample sponsored result with an ordinary result on a narrow screen. Check whether a reader can spot the paid placement without relying on color."],
    ["Prepare a business listing checklist", "Read /directory/list and turn the required fields into a short checklist a local owner can gather before opening the form."],
    ["Check directory card accessibility", "Use a screen reader on a sample result. Verify that each website link identifies the business and the reading order matches the card."],
    ["Draft a 757 storefront spotlight", "Outline a short feature on a local shop. Leave space for the owner’s story, a photo credit and permission to publish."],
    ["Test a long business name", "In a directory preview, try a long shop name and a two-line address. Check for clipped text or buttons pushed out of reach."]
  ],
  siege: [
    ["Outline the first minute of play", "Write three short prompts for a new Hospital Siege tester. Cover finding the objective, understanding the role and recognizing the end of a round."],
    ["Draft a playtest feedback form", "Ask for the build number, device, role and one confusing moment. Leave out real names and contact details."],
    ["Walk the hospital map for dead ends", "On a private build, walk the main routes in both directions. Mark any doorway that traps a player or hides the way back."],
    ["Check touch controls on a phone", "Use an approved test account on a small screen. Check whether moving, looking around and using an action are possible without covering the objective."],
    ["Write round reset checks", "List the inventory, timers, player positions and role state that should reset between rounds. Define what a clean restart should look like."],
    ["Measure frame rate by room", "On one device and graphics setting, compare three areas of the hospital. Record the slowest location and the camera direction."],
    ["Test a mid-round reconnect", "In a private test session, leave and rejoin once. Check whether the returning tester sees the right round state and a clear next action."],
    ["Review silent gameplay cues", "Play a private test with sound muted. List important events that need a visual cue for players who cannot hear the alert."],
    ["Draft private beta patch notes", "Group verified changes, known issues and questions for testers. Leave out tentative features and unconfirmed launch dates."],
    ["Compare two role perspectives", "Ask approved testers in different available roles to describe the same objective. Note where the instructions lead to different expectations."]
  ],
  roleplay: [
    ["Write a Rensselaer scene starter", "Draft a county fair detour scene with a volunteer, a delivery driver and two plausible endings. Give each player a reason to join in."],
    ["Make a first-session glossary", "Pick five terms a new County Roleplay player might hear. Give each a plain-language meaning and one example in character."],
    ["Draft a host handoff note", "Use a fictional session to show the active scene, unresolved story threads and where a new host should resume."],
    ["Create a late-join briefing", "Write a three-line recap a host can adapt for a player arriving mid-scene. Give them one low-pressure way to enter the story."],
    ["Plan a text-only roleplay scene", "Outline a lost-and-found desk exchange that works entirely in Roblox text chat. Keep it playable without voice access."],
    ["Write a pause and resume guide", "Draft short cues a host can use to pause a confusing scene, clarify a boundary and return everyone to play."],
    ["Prepare a community event backdrop", "Pick a public gathering place on the game map. Note a meeting point, accessible approach and backup location for a crowded scene."],
    ["Draft two civilian character cards", "Give a fictional shopkeeper and a visitor a goal, a question and one shared story hook. Keep the characters separate from players’ real identities."],
    ["Build a session recap template", "Include the opening situation, one memorable choice and a thread to revisit. Leave player names and private conversations out."],
    ["Write a roleplay debrief question", "Ask what helped players stay in character and where a host could have made space for a quieter participant."]
  ],
  hq: [
    ["Draft a NASER HQ welcome message", "Introduce the 757 community, project updates and creator networking in three short lines. End with an optional prompt about what someone is building."],
    ["Write a creator collaboration prompt", "Invite members to describe one project, one skill they can offer and one thing they need help with. Keep contact details private."],
    ["Prepare a playtest access FAQ", "Explain how to follow Hospital Siege updates and why joining NASER HQ does not grant private beta access. Avoid promising a place or date."],
    ["Outline a moderator shift handoff", "Create a private template for open questions, urgent concerns and next actions. Refer to internal case links instead of copying member messages."],
    ["Plan a creator showcase", "Draft a short format for a member-approved project demo. Include an introduction, a walkthrough and one specific feedback question."],
    ["Write a fake-staff warning", "Draft a reminder about impersonation. Explain that staff never need a password or login code and point members to the official support page."],
    ["Review Discord channel permissions", "Use Discord’s role preview to check what a new member can read and where they can post. Flag any staff-only rooms visible to that role."],
    ["Draft a weekly community recap", "Collect one verified studio update, one game update and one community highlight. Obtain permission before mentioning a creator."],
    ["Create a feedback thread prompt", "Ask members to describe the page or game, what they expected and what happened. Include a reminder to remove private information from screenshots."],
    ["Plan a newcomer Q&A", "Prepare answers to three common starting questions about website quotes, creator pages and Roblox testing. Keep the details brief enough for Discord."]
  ],
  studio: [
    ["Write a short Naser LLC bio", "Introduce the Newport News studio in two sentences. Mention local web work, Roblox development and the NASER HQ community."],
    ["Draft a 757 Instagram carousel", "Outline three slides for @757naserllc showing a local business need, a sample page and how to request a quote. Use fictional or approved examples."],
    ["Storyboard a TikTok studio tour", "Plan a short @nasertrade clip from a rough sketch to a sample mobile site. Keep client files and personal notifications off screen."],
    ["Outline a developer video", "Draft a @dev.naser clip explaining one game design decision with a before-and-after example. Use only material cleared for public viewing."],
    ["Prepare a monthly project review", "Write down one finished outcome, one unresolved question and one next decision for each Naser LLC project. Use the task history as evidence."],
    ["Draft a studio press kit index", "List the current logo, company description, location and approved project images. Add a credit and usage note for each asset."],
    ["Review the public project roadmap", "Compare the roadmap with the latest confirmed milestones. Flag dates that need verification before the next site update."],
    ["Write an inquiry routing guide", "Separate quote requests, listing corrections, creator questions and game feedback. Identify the right destination for each without forwarding private details."],
    ["Draft a support reply template", "Write a brief acknowledgment that asks for the affected page and a description of the issue. Remind people to keep passwords and payment details private."],
    ["Plan a public update log entry", "Pick one verified change on naser.trade. Draft a short entry explaining what changed, who benefits and where they can try it."]
  ]
};

const normalize = title => title.trim().replace(/\s+/g, " ").toLowerCase();

export function suggestionsFor(tasks, timestampMs) {
  const slot = Math.floor(timestampMs / (30 * 60 * 1000));
  const tracked = new Set(tasks.map(task => normalize(task.title)));
  const suggestions = [];
  for (const [project, drafts] of Object.entries(ideas)) {
    // Rotate the remaining ideas so a tracked title never causes a repeat in the next slot.
    const available = drafts.filter(([title]) => !tracked.has(normalize(title)));
    if (!available.length) continue;
    const [title, notes] = available[slot % available.length];
    suggestions.push({ project, title, notes });
  }
  return suggestions;
}
