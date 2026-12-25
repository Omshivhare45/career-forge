export const profilePath = username => username ? '/profile/' + encodeURIComponent(username) : '/profile';
