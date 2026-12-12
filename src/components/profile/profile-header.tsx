import { getLocaleDictionary } from "@/locales";

export function ProfileHeader() {
  const { profile } = getLocaleDictionary();
  return (
    <div className="flex flex-col gap-1 pt-4">
      <h1 className="text-3xl font-bold">{profile.page.title}</h1>
      <p className="text-lg text-muted-foreground">
        {profile.page.description}
      </p>
    </div>
  );
}
