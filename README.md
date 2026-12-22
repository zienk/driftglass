<h1 align="center">Khúc Xạ</h1>
<p align="center">Three glassy themes for Claude Code, with light that drifts slowly behind the conversation.<br><a href="README.vi.md">Tiếng Việt</a></p>

![The covers of the three themes: Obsidian, Than Ấm and Cực Quang](assets/covers.png)

*Khúc xạ* is Vietnamese for refraction: the bend that turns plain light into colour. The repository is called **driftglass** for what you see: light drifting behind glass.

## What you get

| | Dark | Light |
| --- | --- | --- |
| **Obsidian** | cold black glass | crystal blue |
| **Than Ấm** (Ember) | warm charcoal | cream paper |
| **Cực Quang** (Aurora) | night sky | the same silk by daylight |

- Each theme follows the app's dark or light mode by itself.
- The backdrop moves very slowly, and you can stop it for good. In the desktop app it also holds still when your system asks for less motion.
- `/khuc-xa` opens a panel: pick a theme by its cover and it changes at once. Your choice is kept for the next session.
- A thin row above the prompt shows how full the context is, and how much of your 5-hour and weekly limits is used. It turns amber at 70% and red at 90%.
- The panel speaks English and Vietnamese.

![Each theme in dark and light mode](assets/preview.png)

<sub>Drawn by <code>tools/preview.mjs</code> from the mod's own art and colours. It is a mock-up, not a screenshot of the app.</sub>

## Install

Download the file for your computer from [Releases](https://github.com/zienk/driftglass/releases/latest), run it, then open a **new session** in the Claude app and type `/khuc-xa`.

| Computer | File | How |
| --- | --- | --- |
| Windows 10, 11 | `KhucXa-Setup.exe` | Open it and press **Install** |
| macOS 11 or later | `KhucXa-Setup.dmg` | Open it, then open **Khuc Xa Setup** |
| Linux | `khuc-xa-linux.tar.gz` | Unpack it, then run `sh khuc-xa/install.sh` |

You need the Claude desktop app or Claude Code, opened at least once. You do not need git, Node or administrator rights.

**A warning on first open is expected.** The installers are not signed with a paid certificate. On Windows, choose **More info**, then **Run anyway**. On macOS, open it once and close the warning, then choose **Open Anyway** under **System Settings → Privacy & Security**. You can check a download against `SHA256SUMS.txt`, or read the source here: it is short.

### Without an installer

At the prompt of a terminal session:

```
/plugin install khuc-xa --marketplace zienk/driftglass
```

From a shell:

```
claude plugin install khuc-xa --marketplace zienk/driftglass
```

In the desktop app, click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `zienk/driftglass`, then **Add plugin**. These roads need git.

## Commands

| Type | To |
| --- | --- |
| `/khuc-xa` | open the panel |
| `/khuc-xa obsidian`, `ember`, `aurora` | switch straight to a theme |
| `/khuc-xa off` | go back to the app's own look |

## Remove it

Run the installer again and press **Uninstall** (Linux: `sh khuc-xa/uninstall.sh`). Your other plugins and settings stay as they are.

## Good to know

- Themes show in the Claude desktop and mobile apps. A terminal shows the panel and the usage row alone.
- The message box, code blocks and permission prompts keep the app's own look. Claude Code does not let a mod redraw them.
- The mod changes no file of the Claude app. It uses the mod interface Claude Code offers, reads your usage figures from it, and sends nothing anywhere.
- Built and tested with Claude Code 2.1.354. An older version may refuse it: update Claude first.
- If you keep several Claude profiles with `CLAUDE_CONFIG_DIR`, uninstalling from one removes the mod's files for all of them.

## Work on it

```
claude plugin validate plugin
claude plugin test plugin
claude --plugin-dir ./plugin
```

`node tools/preview.mjs` draws every theme on one page. The installers are in [`installer/`](installer), and [`release.yml`](.github/workflows/release.yml) builds them when a tag such as `v0.1.0` is pushed.

## Credits

The idea of a gallery of themes for an AI app comes from [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism). Khúc Xạ is a separate project: its code and art were made from scratch, and it is not connected with Obsidian Prism or Anthropic.

`plugin/hooks/make-colors.js` and `make-colors.d.ts` are copied unchanged from the mod-writing guide that ships with Claude Code. The rest is under the [MIT License](LICENSE).
