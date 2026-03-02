import * as vscode from "vscode";
// @ts-ignore
import player from "node-wav-player";

let lastPlayed = 0;

// This method is called when your extension is activated
export function activate(context: vscode.ExtensionContext) {
  console.log("TermAlert Activated 🔥");
  const defaultSoundPath = vscode.Uri.joinPath(
    context.extensionUri,
    "media",
    "default.wav",
  ).fsPath;

  const disposable = vscode.window.onDidEndTerminalShellExecution(
    async (event) => {
      const config = vscode.workspace.getConfiguration("termAlert");
      const volume = config.get<number>("volume") ?? 0.8;

      if (!config.get<boolean>("enabled")) {
        return;
      }
      // Debounce
      if (Date.now() - lastPlayed < 500) {
        return;
      }
      lastPlayed = Date.now();
      if (event.exitCode !== undefined && event.exitCode !== 0) {
        const soundPath = config.get<string>("errorSoundPath") || defaultSoundPath;
        if (soundPath) {
          try {
            await player.play({
              path: soundPath,
              volume,
            });
          } catch (err) {
            console.error("Failed to play sound:", err);
          }
        }
      }
    },
  );

  context.subscriptions.push(disposable);
}

// This method is called when your extension is deactivated
export function deactivate() {}
