import { SVGProps } from 'react';

const VideoPlaylist = (props: SVGProps<SVGSVGElement>) => {
  const { stroke, color, ...restProps } = props;
  const strokeColor = stroke || color || '#D93025';

  return (
    <svg
      width="20"
      height="21"
      viewBox="0 0 20 21"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...restProps}
    >
      <path
        d="M2.08301 7.06274H17.9163"
        stroke={strokeColor}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M14.165 2.89624L11.665 7.06291"
        stroke={strokeColor}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M8.33301 2.89624L5.83301 7.06291"
        stroke={strokeColor}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M2.08301 10.8129C2.08301 7.08096 2.08301 5.21498 3.24237 4.05561C4.40175 2.89624 6.26772 2.89624 9.99967 2.89624C13.7316 2.89624 15.5976 2.89624 16.757 4.05561C17.9163 5.21498 17.9163 7.08096 17.9163 10.8129C17.9163 14.5448 17.9163 16.4108 16.757 17.5702C15.5976 18.7296 13.7316 18.7296 9.99967 18.7296C6.26772 18.7296 4.40175 18.7296 3.24237 17.5702C2.08301 16.4108 2.08301 14.5448 2.08301 10.8129Z"
        stroke={strokeColor}
        strokeWidth="1.25"
      />
      <path
        d="M12.4599 13.2252C12.3337 13.7474 11.7371 14.1165 10.5439 14.8547C9.39044 15.5682 8.81377 15.925 8.34894 15.7816C8.15681 15.7223 7.98173 15.6097 7.84054 15.4545C7.49902 15.0793 7.49902 14.3516 7.49902 12.8962C7.49902 11.4408 7.49902 10.713 7.84054 10.3378C7.98173 10.1827 8.15681 10.0701 8.34894 10.0108C8.81377 9.86735 9.39044 10.2242 10.5439 10.9377C11.7371 11.6758 12.3337 12.0449 12.4599 12.5672C12.512 12.7828 12.512 13.0096 12.4599 13.2252Z"
        stroke={strokeColor}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default VideoPlaylist;
