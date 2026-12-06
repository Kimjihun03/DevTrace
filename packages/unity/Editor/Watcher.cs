using System;
using System.IO;
using System.Security.Cryptography;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;

namespace DevTrace.Editor
{
    internal sealed class Watcher : AssetPostprocessor
    {
        private const string Index = Collector.Folder + "/scripts";
        internal static void Baseline()
        {
            Directory.CreateDirectory(Index);
            foreach (string guid in AssetDatabase.FindAssets("t:MonoScript", new[] { "Assets" }))
                Inspect(AssetDatabase.GUIDToAssetPath(guid), false);
        }

        private static void Inspect(string path, bool notify)
        {
            if (!path.StartsWith("Assets/", StringComparison.Ordinal) ||
                !path.EndsWith(".cs", StringComparison.OrdinalIgnoreCase) || !File.Exists(path)) return;
            string guid = AssetDatabase.AssetPathToGUID(path);
            if (!Guid.TryParse(guid, out _)) return;
            string index = Path.Combine(Index, guid);
            string digest = FileDigest(path);
            if (File.Exists(index) && File.ReadAllText(index) == digest) return;
            if (notify) Collector.Add("script.changed");
            Directory.CreateDirectory(Index);
            File.WriteAllText(index, digest);
        }

        internal static string FileDigest(string path)
        {
            using var stream = File.OpenRead(path);
            using var sha = SHA256.Create();
            return Convert.ToBase64String(sha.ComputeHash(stream));
        }

        private static void OnPostprocessAllAssets(string[] imported, string[] deleted, string[] moved, string[] from)
        {
            if (!Collector.Data.enabled) return;
            int count = 0;
            foreach (string path in imported) {
                if (!path.StartsWith("Assets/", StringComparison.Ordinal)) continue;
                if (path.EndsWith(".cs", StringComparison.OrdinalIgnoreCase)) Inspect(path, true);
                else count++;
            }
            foreach (var paths in new[] { deleted, moved })
                foreach (var path in paths) if (path.StartsWith("Assets/", StringComparison.Ordinal)) count++;
            if (count > 0) Local("asset activity " + count);
        }

        internal static void Local(string text)
        {
            if (!Collector.Data.enabled) return;
            Collector.Data.local = text + " " + DateTime.UtcNow.ToString("O");
            Collector.Data.activity.Add(Collector.Data.local);
            if (Collector.Data.activity.Count > 100) Collector.Data.activity.RemoveAt(0);
            Collector.Save();
        }
    }

    internal sealed class BuildWatcher : IPreprocessBuildWithReport, IPostprocessBuildWithReport
    {
        public int callbackOrder => 0;
        public void OnPreprocessBuild(BuildReport report) => Watcher.Local("build started; result unconfirmed");
        public void OnPostprocessBuild(BuildReport report) => Watcher.Local("build " + report.summary.result);
    }
}
