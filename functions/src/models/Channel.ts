export type Channel = {
    id: string,
    title: string,
    description: string,
    thumbnail: string,
    subscriberCount: string,
    videoCount: string,
    viewCount: string,
    uploadsPlaylistId: string
}

export type SearchChannelResult = {
    publishedAt: string,
    channelId: string,
    title: string,
    description: string,
    thumbnails: {
        default: {
            url: string
        },
        medium: {
            url: string
        },
        high: {
            url: string
        }
    },
    channelTitle: string,
    liveBroadcastContent: string,
    publishTime: string
}
