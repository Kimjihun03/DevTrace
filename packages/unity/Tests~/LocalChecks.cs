using System;
using System.IO;

namespace DevTrace.Editor
{
    internal static class LocalChecks
    {
        private static void Main()
        {
            string target = "DevTrace/test/" + Guid.NewGuid();
            string secret = Guid.NewGuid().ToString("N");
            string file = Path.GetTempFileName();
            try {
                File.WriteAllText(file, "first");
                string original = Watcher.FileDigest(file);
                File.SetLastWriteTimeUtc(file, DateTime.UtcNow.AddMinutes(-1));
                if (Watcher.FileDigest(file) != original) throw new Exception("Timestamp changed digest");
                File.WriteAllText(file, "second");
                if (Watcher.FileDigest(file) == original) throw new Exception("Edit missed");
                Console.WriteLine("PASS content digest");
                Vault.Save(target, secret);
                if (Vault.Read(target) != secret) throw new Exception("Credential round trip failed");
                if (!Vault.CredDeleteW(target, 1, 0) || Vault.Read(target) != null)
                    throw new Exception("Credential cleanup failed");
                Console.WriteLine("PASS Windows Credential Manager");
            } finally {
                Vault.CredDeleteW(target, 1, 0);
                File.Delete(file);
            }
        }
    }
}
