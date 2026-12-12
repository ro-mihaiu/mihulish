const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { AttachmentBuilder } = require("discord.js");

const TRANSCRIPT_CHANNEL_ID = "1498689218640220252";
const PART_BYTES = 7 * 1024 * 1024;
const TRANSCRIPT_FILE = /\.(?:html?|txt|json)$/i;

async function exportTickets(interaction) {
  const channel = await interaction.guild.channels.fetch(TRANSCRIPT_CHANNEL_ID).catch(() => null);
  if (!channel?.isTextBased() || !channel.messages)
    return interaction.editReply("I can't read the transcript archive channel.");

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mihulish-tickets-"));
  const files = [];
  let fd;
  let bytes = 0;
  let count = 0;
  let before;

  function startPart() {
    if (fd !== undefined) fs.closeSync(fd);
    const file = path.join(dir, `tickets-${String(files.length + 1).padStart(3, "0")}.jsonl`);
    fd = fs.openSync(file, "w", 0o600);
    files.push(file);
    bytes = 0;
  }

  try {
    startPart();
    // Continue until Discord has no older messages. There is deliberately no
    // fixed page limit: this command is for the full accessible channel history.
    while (true) {
      const batch = await channel.messages.fetch({ limit: 100, before, cache: false });
      if (!batch.size) break;
      for (const message of batch.values()) {
        for (const attachment of message.attachments.values()) {
          if (!TRANSCRIPT_FILE.test(attachment.name || "")) continue;
          const response = await fetch(attachment.url, { signal: AbortSignal.timeout(30000) });
          if (!response.ok) throw new Error(`Could not download ${attachment.name} (HTTP ${response.status}).`);
          const body = await response.text();
          const line = JSON.stringify({
            sourceChannelId: TRANSCRIPT_CHANNEL_ID,
            sourceMessageId: message.id,
            postedAt: message.createdAt.toISOString(),
            filename: attachment.name,
            contentType: attachment.contentType || null,
            transcript: body,
          }) + "\n";
          const size = Buffer.byteLength(line);
          if (size > PART_BYTES)
            throw new Error(`${attachment.name} is too large for a single Discord upload.`);
          if (bytes + size > PART_BYTES) startPart();
          fs.writeSync(fd, line);
          bytes += size;
          count++;
        }
      }
      before = batch.last().id;
      if (batch.size < 100) break;
    }
    fs.closeSync(fd);
    fd = undefined;
    if (!count) return interaction.editReply("No transcript attachments were found in the archive channel.");

    await interaction.editReply({
      content: `Exported ${count} transcript attachment(s) from <#${TRANSCRIPT_CHANNEL_ID}> in ${files.length} JSONL file(s). Each line contains the original transcript text and its source message ID.`,
      files: [new AttachmentBuilder(files[0])],
      allowedMentions: { parse: [] },
    });
    for (const file of files.slice(1)) {
      await interaction.followUp({
        content: "Ticket export continued:",
        files: [new AttachmentBuilder(file)],
        flags: 64,
      });
    }
  } catch (error) {
    console.error("[tickets export]", error.message);
    await interaction.editReply(`Ticket export failed: ${error.message}`).catch(() => {});
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

module.exports = { exportTickets };
