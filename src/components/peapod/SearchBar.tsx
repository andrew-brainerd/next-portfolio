'use client';

interface SearchBarProps {
  searchText: string;
  onSearchTextChange: (text: string) => void;
}

export const SearchBar = ({ searchText, onSearchTextChange }: SearchBarProps) => {
  return (
    <div className="mt-2.5">
      <input
        type="text"
        className="appearance-none bg-surface-raised border border-line rounded-md text-fg outline-none py-2.5 px-3 transition-[border] duration-200 focus:border-focus text-base w-full"
        placeholder="Search for a song"
        value={searchText}
        onChange={e => onSearchTextChange(e.target.value)}
      />
    </div>
  );
};
