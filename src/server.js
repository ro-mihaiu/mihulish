const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType } = require("discord.js");

function serverPayload(guild) {
  const channels = [...guild.channels.cache.values()];
  const text = channels.filter((channel) => channel.type === ChannelType.GuildText || channel.type === ChannelType.GuildAnnouncement).length;
  const voice = channels.filter((channel) => channel.type === ChannelType.GuildVoice || channel.type === ChannelType.GuildStageVoice).length;
  const categories = channels.filter((channel) => channel.type === ChannelType.GuildCategory).length;
  const forums = channels.filter((channel) => channel.type === ChannelType.GuildForum).length;
  const icon = guild.iconURL({ size: 256 });
  const description = guild.description || "No server description set.";
  const card = new EmbedBuilder()
    .setColor(0xe91e63)
    .setTitle(`${guild.name} • Level ${guild.premiumTier}`)
    .setDescription(description)
    .setThumbnail(icon)
    .addFields(
      { name: "Server ID", value: `\`${guild.id}\``, inline: true },
      { name: "Verified", value: guild.features.includes("VERIFIED") ? "Yes" : "No", inline: true },
      { name: "Partnered", value: guild.features.includes("PARTNERED") ? "Yes" : "No", inline: true },
      { name: "Owner", value: `<@${guild.ownerId}>`, inline: false },
      { name: "Members", value: `${guild.memberCount ?? "Unknown"}`, inline: false },
      { name: "Channels", value: `Total: ${channels.length}\nText: ${text} | Voice: ${voice} | Forums: ${forums} | Categories: ${categories}`, inline: false },
      { name: "Roles", value: `${Math.max(0, guild.roles.cache.size - 1)}`, inline: true },
      { name: "Emojis / Stickers", value: `${guild.emojis.cache.size} / ${guild.stickers.cache.size}`, inline: true },
      { name: "Verification", value: ["None", "Low", "Medium", "High", "Very high"][guild.verificationLevel] || "Unknown", inline: true },
      { name: "Community", value: guild.features.includes("COMMUNITY") ? "Enabled" : "Disabled", inline: true },
      { name: "Boosts", value: `${guild.premiumSubscriptionCount ?? 0}`, inline: false },
      { name: "Created at", value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: false },
    );
  const row = icon ? new ActionRowBuilder().addComponents(
    new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel("Icon Link").setURL(icon),
  ) : null;
  return { embeds: [card], components: row ? [row] : [] };
}

module.exports = { serverPayload };
