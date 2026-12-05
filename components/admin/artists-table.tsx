import { listAdminArtists } from "@/lib/data/admin";
import { ArtistPanel } from "./artist-panel";

export async function ArtistsTable() {
  const artists = await listAdminArtists();

  if (artists.length === 0) {
    return <p className="py-12 text-muted">No artists yet.</p>;
  }

  return (
    <>
      <table className="hidden w-full border-collapse tab:table">
        <caption className="sr-only">Artists</caption>
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="px-3 py-3 text-left">Artist</th>
            <th scope="col" className="px-3 py-3 text-left">Tracks</th>
            <th scope="col" className="px-3 py-3 text-right"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {artists.map((artist) => (
            <tr key={artist.id} className="h-16 border-b border-line">
              <td className="px-3">
                <div className="flex items-center gap-3">
                  {artist.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={artist.imageUrl} alt="" className="size-10 rounded-full object-cover" />
                  ) : (
                    <div className="flex size-10 items-center justify-center rounded-full bg-surface-2 font-bold">
                      {artist.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-bold">{artist.name}</p>
                    {artist.verified && <p className="text-small text-muted">Verified</p>}
                  </div>
                </div>
              </td>
              <td className="tnum px-3 text-muted">{artist.trackCount}</td>
              <td className="px-3 text-right">
                <ArtistPanel artist={artist} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="space-y-2 tab:hidden">
        {artists.map((artist) => (
          <li key={artist.id} className="flex items-center gap-3 rounded-md bg-surface p-3">
            {artist.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={artist.imageUrl} alt="" className="size-12 rounded-full object-cover" />
            ) : (
              <div className="flex size-12 items-center justify-center rounded-full bg-surface-2 font-bold">
                {artist.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{artist.name}</p>
              <p className="text-small text-muted">{artist.trackCount} tracks</p>
            </div>
            <ArtistPanel artist={artist} />
          </li>
        ))}
      </ul>
    </>
  );
}
